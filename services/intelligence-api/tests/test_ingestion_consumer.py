from __future__ import annotations

import asyncio
from uuid import UUID

from app.ingestion.consumer import (
    IndexQueueConsumer,
    retry_delay_seconds,
    safe_error_code,
)
from app.ingestion.contracts import (
    ClaimedIndexJob,
    IndexOperation,
    IngestionResult,
)
from app.ingestion.worker import IngestionRetryableError


EVENT_ID = UUID("b2d7c7d0-7395-4a5c-a271-b91b51e53c0c")
SOURCE_ID = UUID("47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e")
CLAIM_TOKEN = UUID("6d7ef1b0-0ea7-41ef-83d1-a1c0f4de4a00")


def make_job(attempt_count: int = 1) -> ClaimedIndexJob:
    return ClaimedIndexJob(
        event_id=EVENT_ID,
        source_entry_id=SOURCE_ID,
        operation=IndexOperation.UPSERT,
        attempt_count=attempt_count,
        claim_token=CLAIM_TOKEN,
    )


class FakeOutbox:
    def __init__(self) -> None:
        self.completed: list[tuple[UUID, UUID]] = []
        self.retries: list[dict[str, object]] = []
        self.renew_calls = 0
        self.renew_result = True
        self.complete_result = True
        self.retry_result: str | None = "retry"

    async def claim(self, *, limit: int, lease_seconds: int):
        del limit, lease_seconds
        return []

    async def renew_job(self, event_id, claim_token, lease_seconds):
        del event_id, claim_token, lease_seconds
        self.renew_calls += 1
        return self.renew_result

    async def complete(self, event_id, claim_token, lease_seconds):
        self.completed.append((event_id, claim_token, lease_seconds))
        return self.complete_result

    async def retry(
        self,
        event_id,
        claim_token,
        *,
        error_code,
        delay_seconds,
        max_attempts,
        lease_seconds,
    ):
        self.retries.append(
            {
                "event_id": event_id,
                "claim_token": claim_token,
                "error_code": error_code,
                "delay_seconds": delay_seconds,
                "max_attempts": max_attempts,
                "lease_seconds": lease_seconds,
            }
        )
        return self.retry_result


class FakeProcessor:
    def __init__(self, error: Exception | None = None) -> None:
        self.error = error
        self.calls = 0
        self.cancelled = False
        self.started = asyncio.Event()

    async def process(self, source_entry_id, *, trace_id=None):
        assert source_entry_id == SOURCE_ID
        assert trace_id == str(EVENT_ID)
        self.calls += 1
        self.started.set()
        if self.error is not None:
            raise self.error
        return IngestionResult(
            source_entry_id=SOURCE_ID,
            status="indexed",
            changed=True,
            vector_count=3,
            source_version="a" * 64,
        )


class BlockingProcessor(FakeProcessor):
    async def process(self, source_entry_id, *, trace_id=None):
        assert source_entry_id == SOURCE_ID
        assert trace_id == str(EVENT_ID)
        self.calls += 1
        self.started.set()
        try:
            await asyncio.Event().wait()
        except asyncio.CancelledError:
            self.cancelled = True
            raise


def make_consumer(outbox, processor, **kwargs):
    return IndexQueueConsumer(
        outbox=outbox,
        processor=processor,
        job_lease_seconds=60,
        heartbeat_interval_seconds=0.01,
        poll_interval_seconds=0.01,
        random_source=lambda: 0.5,
        **kwargs,
    )


def test_successful_job_is_acknowledged_only_after_processing():
    outbox = FakeOutbox()
    processor = FakeProcessor()
    consumer = make_consumer(outbox, processor)

    asyncio.run(consumer.process_job(make_job()))

    assert processor.calls == 1
    assert outbox.completed == [(EVENT_ID, CLAIM_TOKEN, 60)]
    assert outbox.retries == []


def test_failed_job_is_retried_using_safe_error_code_only(caplog):
    sensitive_value = "visitor.private@example.com"
    outbox = FakeOutbox()
    processor = FakeProcessor(
        IngestionRetryableError(f"provider rejected content containing {sensitive_value}")
    )
    consumer = make_consumer(outbox, processor)

    asyncio.run(consumer.process_job(make_job(attempt_count=3)))

    assert outbox.completed == []
    assert len(outbox.retries) == 1
    assert outbox.retries[0]["error_code"] == "INGESTION_RETRYABLE"
    assert outbox.retries[0]["delay_seconds"] == 60
    assert outbox.retries[0]["max_attempts"] == 8
    assert sensitive_value not in caplog.text
    assert sensitive_value not in repr(outbox.retries)


def test_last_attempt_is_sent_to_dead_letter_state():
    outbox = FakeOutbox()
    outbox.retry_result = "dead_letter"
    processor = FakeProcessor(IngestionRetryableError("temporary provider failure"))
    consumer = make_consumer(outbox, processor)

    asyncio.run(consumer.process_job(make_job(attempt_count=8)))

    assert outbox.retries[0]["error_code"] == "INGESTION_RETRYABLE"
    assert outbox.retries[0]["max_attempts"] == 8


def test_lost_job_claim_cancels_processing_without_ack_or_retry():
    async def exercise():
        outbox = FakeOutbox()
        outbox.renew_result = False
        processor = BlockingProcessor()
        consumer = make_consumer(outbox, processor)
        await consumer.process_job(make_job())
        return outbox, processor

    outbox, processor = asyncio.run(exercise())

    assert processor.calls == 1
    assert processor.cancelled is True
    assert outbox.completed == []
    assert outbox.retries == []
    assert outbox.renew_calls >= 1


def test_stale_ack_does_not_schedule_retry():
    outbox = FakeOutbox()
    outbox.complete_result = False
    processor = FakeProcessor()
    consumer = make_consumer(outbox, processor)

    asyncio.run(consumer.process_job(make_job()))

    assert outbox.completed == [(EVENT_ID, CLAIM_TOKEN, 60)]
    assert outbox.retries == []


def test_retry_backoff_is_exponential_capped_and_jittered():
    assert retry_delay_seconds(1, random_value=0.5) == 15
    assert retry_delay_seconds(2, random_value=0.5) == 30
    assert retry_delay_seconds(3, random_value=0.5) == 60
    assert retry_delay_seconds(50, random_value=1.0) == 1_800
    assert retry_delay_seconds(1, random_value=0.0) == 12
    assert retry_delay_seconds(1, random_value=1.0) == 18


def test_safe_error_mapping_never_uses_exception_text():
    secret = "sk-test-" + ("x" * 40)
    error = RuntimeError(secret)

    assert safe_error_code(error) == "INGESTION_UNEXPECTED"
    assert secret not in safe_error_code(error)
