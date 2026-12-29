from __future__ import annotations

import asyncio
import logging
import random
from typing import Callable, Protocol
from uuid import UUID

from app.ingestion.contracts import ClaimedIndexJob, IngestionResult
from app.ingestion.source import CmsReadError
from app.ingestion.worker import IngestionRetryableError, IngestionWorker


logger = logging.getLogger("murshi.ingestion.consumer")


class OutboxRepository(Protocol):
    async def claim(self, *, limit: int, lease_seconds: int) -> list[ClaimedIndexJob]: ...
    async def renew_job(self, event_id: UUID, claim_token: UUID, lease_seconds: int) -> bool: ...
    async def complete(
        self, event_id: UUID, claim_token: UUID, lease_seconds: int
    ) -> bool: ...
    async def retry(
        self,
        event_id: UUID,
        claim_token: UUID,
        *,
        error_code: str,
        delay_seconds: int,
        max_attempts: int,
        lease_seconds: int,
    ) -> str | None: ...


class JobProcessor(Protocol):
    async def process(
        self,
        source_entry_id: UUID,
        *,
        trace_id: str | None = None,
    ) -> IngestionResult: ...


class JobLeaseLostError(RuntimeError):
    pass


def retry_delay_seconds(
    attempt_count: int,
    *,
    base_seconds: int = 15,
    maximum_seconds: int = 1_800,
    random_value: float | None = None,
) -> int:
    """Capped exponential backoff with 20% jitter to avoid synchronized retries."""
    attempt = max(1, attempt_count)
    base = min(maximum_seconds, base_seconds * (2 ** min(attempt - 1, 16)))
    jitter_sample = random.random() if random_value is None else random_value
    jitter_sample = min(1.0, max(0.0, jitter_sample))
    return max(1, min(maximum_seconds, round(base * (0.8 + (jitter_sample * 0.4)))))


def safe_error_code(error: Exception) -> str:
    # Never persist exception text: provider/driver messages may include sensitive values.
    if isinstance(error, CmsReadError):
        return "CMS_READ_FAILED"
    if isinstance(error, IngestionRetryableError):
        return "INGESTION_RETRYABLE"
    if isinstance(error, JobLeaseLostError):
        return "JOB_LEASE_LOST"
    return "INGESTION_UNEXPECTED"


class IndexQueueConsumer:
    """Bounded outbox consumer with claim heartbeats, safe retries and DLQ handoff."""

    def __init__(
        self,
        *,
        outbox: OutboxRepository,
        processor: JobProcessor | IngestionWorker,
        concurrency: int = 2,
        job_lease_seconds: int = 300,
        heartbeat_interval_seconds: float | None = None,
        poll_interval_seconds: float = 2.0,
        max_attempts: int = 8,
        random_source: Callable[[], float] = random.random,
    ) -> None:
        if not 1 <= concurrency <= 20:
            raise ValueError("concurrency must be between 1 and 20")
        if job_lease_seconds < 60:
            raise ValueError("job_lease_seconds must be at least 60")
        if poll_interval_seconds <= 0:
            raise ValueError("poll_interval_seconds must be positive")
        self._outbox = outbox
        self._processor = processor
        self._concurrency = concurrency
        self._job_lease_seconds = job_lease_seconds
        self._heartbeat_interval = (
            heartbeat_interval_seconds
            if heartbeat_interval_seconds is not None
            else max(10.0, job_lease_seconds / 3)
        )
        if self._heartbeat_interval <= 0:
            raise ValueError("heartbeat interval must be positive")
        self._poll_interval = poll_interval_seconds
        self._max_attempts = max(1, min(max_attempts, 20))
        self._random_source = random_source

    async def run(self, stop_event: asyncio.Event) -> None:
        """Poll until stopped. Database failures leave claims to expire and be reclaimed."""
        while not stop_event.is_set():
            try:
                jobs = await self._outbox.claim(
                    limit=self._concurrency,
                    lease_seconds=self._job_lease_seconds,
                )
            except asyncio.CancelledError:
                raise
            except Exception as error:
                logger.error("index_outbox_claim_failed error_code=%s", safe_error_code(error))
                await self._wait_or_stop(stop_event)
                continue

            if not jobs:
                await self._wait_or_stop(stop_event)
                continue

            await asyncio.gather(*(self.process_job(job) for job in jobs))

    async def _wait_or_stop(self, stop_event: asyncio.Event) -> None:
        try:
            await asyncio.wait_for(stop_event.wait(), timeout=self._poll_interval)
        except asyncio.TimeoutError:
            return

    async def _renew_claim(
        self,
        job: ClaimedIndexJob,
        stop_event: asyncio.Event,
        lease_lost: asyncio.Event,
    ) -> None:
        try:
            while True:
                try:
                    await asyncio.wait_for(
                        stop_event.wait(),
                        timeout=self._heartbeat_interval,
                    )
                    return
                except asyncio.TimeoutError:
                    renewed = await self._outbox.renew_job(
                        job.event_id,
                        job.claim_token,
                        self._job_lease_seconds,
                    )
                    if not renewed:
                        lease_lost.set()
                        return
        except asyncio.CancelledError:
            raise
        except Exception:
            # If claim ownership cannot be proven, provider/vector work must stop.
            lease_lost.set()

    async def process_job(self, job: ClaimedIndexJob) -> None:
        stop_heartbeat = asyncio.Event()
        lease_lost = asyncio.Event()
        heartbeat = asyncio.create_task(
            self._renew_claim(job, stop_heartbeat, lease_lost)
        )
        lease_lost_waiter = asyncio.create_task(lease_lost.wait())
        process_task = asyncio.create_task(
            self._processor.process(
                job.source_entry_id,
                trace_id=str(job.event_id),
            )
        )

        try:
            done, _ = await asyncio.wait(
                {process_task, lease_lost_waiter},
                return_when=asyncio.FIRST_COMPLETED,
            )
            if lease_lost_waiter in done and lease_lost.is_set():
                process_task.cancel()
                await asyncio.gather(process_task, return_exceptions=True)
                raise JobLeaseLostError("The outbox claim lease was lost")

            result = await process_task
            stop_heartbeat.set()
            await heartbeat
            if lease_lost.is_set():
                raise JobLeaseLostError("The outbox claim lease was lost")

            completed = await self._outbox.complete(
                job.event_id, job.claim_token, self._job_lease_seconds
            )
            if not completed:
                logger.warning(
                    "index_job_ack_stale event_id=%s attempt=%s",
                    job.event_id,
                    job.attempt_count,
                )
                return

            logger.info(
                "index_job_completed event_id=%s source_entry_id=%s attempt=%s status=%s vectors=%s",
                job.event_id,
                job.source_entry_id,
                job.attempt_count,
                result.status,
                result.vector_count,
            )
        except asyncio.CancelledError:
            if not process_task.done():
                process_task.cancel()
            stop_heartbeat.set()
            await asyncio.gather(process_task, heartbeat, return_exceptions=True)
            raise
        except Exception as error:
            stop_heartbeat.set()
            await asyncio.gather(heartbeat, return_exceptions=True)

            if lease_lost.is_set() or isinstance(error, JobLeaseLostError):
                logger.warning(
                    "index_job_claim_lost event_id=%s attempt=%s",
                    job.event_id,
                    job.attempt_count,
                )
                return

            error_code = safe_error_code(error)
            delay = retry_delay_seconds(
                job.attempt_count,
                random_value=self._random_source(),
            )
            try:
                retry_status = await self._outbox.retry(
                    job.event_id,
                    job.claim_token,
                    error_code=error_code,
                    delay_seconds=delay,
                    max_attempts=self._max_attempts,
                    lease_seconds=self._job_lease_seconds,
                )
            except Exception as retry_error:
                # Leave the claim to expire; another consumer can safely reclaim it.
                logger.error(
                    "index_job_retry_schedule_failed event_id=%s error_code=%s",
                    job.event_id,
                    safe_error_code(retry_error),
                )
                return

            logger.warning(
                "index_job_failed event_id=%s attempt=%s error_code=%s retry_status=%s delay_seconds=%s",
                job.event_id,
                job.attempt_count,
                error_code,
                retry_status or "claim_lost",
                delay,
            )
        finally:
            stop_heartbeat.set()
            if not heartbeat.done():
                await asyncio.gather(heartbeat, return_exceptions=True)
            if not lease_lost_waiter.done():
                lease_lost_waiter.cancel()
                await asyncio.gather(lease_lost_waiter, return_exceptions=True)
