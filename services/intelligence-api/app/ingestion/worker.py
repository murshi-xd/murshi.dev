from __future__ import annotations

import asyncio
import hashlib
import math
from datetime import datetime, timezone
from typing import Protocol, Sequence
from uuid import UUID, uuid4

from app.ingestion.chunker import CHUNKING_VERSION, chunk_document
from app.ingestion.contracts import (
    CmsContentType,
    IndexState,
    IngestionResult,
    VectorRecord,
)
from app.ingestion.normalise import ContentNormalisationError, normalise_public_record
from app.ingestion.source import PublicContentSource
from app.privacy.types import OutputDlpDecision


class IngestionRetryableError(RuntimeError):
    pass


class PrivacyScanner(Protocol):
    policy_version: str

    def sanitize_output(
        self,
        text: str,
        *,
        trace_id: str | None = None,
        allowed_public_person_names: Sequence[str] = (),
    ) -> OutputDlpDecision: ...


class TextEmbedder(Protocol):
    model_version: str

    async def embed_documents(self, texts: Sequence[str]) -> Sequence[Sequence[float]]: ...


class VectorIndex(Protocol):
    async def upsert(self, records: Sequence[VectorRecord]) -> None: ...
    async def delete_obsolete(self, source_entry_id: UUID, keep_source_version: str) -> None: ...
    async def delete_source(self, source_entry_id: UUID) -> None: ...


class IndexStateRepository(Protocol):
    async def acquire_lease(
        self, source_entry_id: UUID, lease_token: UUID, lease_seconds: int
    ) -> bool: ...
    async def renew_lease(
        self, source_entry_id: UUID, lease_token: UUID, lease_seconds: int
    ) -> bool: ...
    async def release_lease(self, source_entry_id: UUID, lease_token: UUID) -> None: ...
    async def get(self, source_entry_id: UUID) -> IndexState | None: ...
    async def save(self, state: IndexState, lease_token: UUID) -> None: ...


class IngestionWorker:
    """Idempotent index writer with per-source leases and fail-closed privacy."""

    def __init__(
        self,
        *,
        source: PublicContentSource,
        privacy: PrivacyScanner,
        embedder: TextEmbedder,
        vector_index: VectorIndex,
        state_repository: IndexStateRepository,
        expected_dimensions: int,
        max_chunk_chars: int = 1_800,
        overlap_chars: int = 180,
        lease_seconds: int = 300,
    ) -> None:
        if expected_dimensions <= 0:
            raise ValueError("expected_dimensions must be positive")
        if lease_seconds < 60:
            raise ValueError("lease_seconds must be at least 60")
        model_version = getattr(embedder, "model_version", "")
        if not isinstance(model_version, str) or not model_version.strip() or len(model_version) > 128:
            raise ValueError("embedder must expose a stable, non-empty model_version")
        self._source = source
        self._privacy = privacy
        self._embedder = embedder
        self._vector_index = vector_index
        self._states = state_repository
        self._dimensions = expected_dimensions
        self._max_chunk_chars = max_chunk_chars
        self._overlap_chars = overlap_chars
        self._lease_seconds = lease_seconds

    async def process(self, source_entry_id: UUID, *, trace_id: str | None = None) -> IngestionResult:
        lease_token = uuid4()
        acquired = await self._states.acquire_lease(
            source_entry_id, lease_token, self._lease_seconds
        )
        if not acquired:
            raise IngestionRetryableError("Another worker currently owns this source record")

        stop_heartbeat = asyncio.Event()
        lease_lost = asyncio.Event()
        heartbeat = asyncio.create_task(
            self._maintain_lease(source_entry_id, lease_token, stop_heartbeat, lease_lost)
        )
        try:
            return await self._process_locked(
                source_entry_id,
                lease_token=lease_token,
                lease_lost=lease_lost,
                trace_id=trace_id,
            )
        finally:
            stop_heartbeat.set()
            await heartbeat
            try:
                await self._states.release_lease(source_entry_id, lease_token)
            except Exception as exc:
                raise IngestionRetryableError("Index source lease could not be released") from exc

    async def _maintain_lease(
        self,
        source_entry_id: UUID,
        lease_token: UUID,
        stop: asyncio.Event,
        lost: asyncio.Event,
    ) -> None:
        interval = max(10, self._lease_seconds // 3)
        try:
            while True:
                try:
                    await asyncio.wait_for(stop.wait(), timeout=interval)
                    return
                except asyncio.TimeoutError:
                    renewed = await self._states.renew_lease(
                        source_entry_id, lease_token, self._lease_seconds
                    )
                    if not renewed:
                        lost.set()
                        return
        except Exception:
            # Never continue provider egress or vector writes after lease health is uncertain.
            lost.set()

    @staticmethod
    def _assert_lease(lease_lost: asyncio.Event) -> None:
        if lease_lost.is_set():
            raise IngestionRetryableError("Source lease was lost; retry indexing")

    async def _process_locked(
        self,
        source_entry_id: UUID,
        *,
        lease_token: UUID,
        lease_lost: asyncio.Event,
        trace_id: str | None,
    ) -> IngestionResult:
        previous = await self._states.get(source_entry_id)
        record = await self._source.get_by_id(source_entry_id)

        if record is None:
            return await self._purge(source_entry_id, previous, "deleted", lease_token)
        if record.status.value != "published":
            return await self._purge(source_entry_id, previous, "excluded", lease_token)

        try:
            document = normalise_public_record(record)
        except ContentNormalisationError:
            return await self._purge(source_entry_id, previous, "quarantined", lease_token)

        allowed_names: tuple[str, ...] = ()
        if record.content_type == CmsContentType.PROFILE:
            # The only name exception is the title of an approved, published profile record.
            allowed_names = (record.title,)

        try:
            decision = self._privacy.sanitize_output(
                document.text,
                trace_id=trace_id,
                allowed_public_person_names=allowed_names,
            )
        except Exception as exc:
            raise IngestionRetryableError("Privacy scan failed; the record was not indexed") from exc

        if not decision.allowed:
            if decision.code in {"OUTPUT_DLP_UNAVAILABLE", "PRIVACY_AUDIT_UNAVAILABLE"}:
                raise IngestionRetryableError("Privacy controls are unavailable; retry indexing")
            return await self._purge(source_entry_id, previous, "quarantined", lease_token)

        safe_text = decision.safe_text
        if not safe_text:
            return await self._purge(source_entry_id, previous, "empty", lease_token)

        version_material = "\n".join(
            (safe_text, self._privacy.policy_version, CHUNKING_VERSION, self._embedder.model_version)
        ).encode("utf-8")
        source_version = hashlib.sha256(version_material).hexdigest()

        if (
            previous is not None
            and previous.status == "indexed"
            and previous.source_version == source_version
        ):
            self._assert_lease(lease_lost)
            # Reconcile old/orphan versions even when the CMS event is a duplicate.
            await self._vector_index.delete_obsolete(source_entry_id, source_version)
            return IngestionResult(
                source_entry_id=source_entry_id,
                status="unchanged",
                changed=False,
                vector_count=len(previous.vector_ids),
                source_version=source_version,
            )

        chunks = chunk_document(
            safe_text,
            max_chars=self._max_chunk_chars,
            overlap_chars=self._overlap_chars,
        )
        if not chunks:
            return await self._purge(source_entry_id, previous, "empty", lease_token)

        self._assert_lease(lease_lost)
        try:
            embeddings = await self._embedder.embed_documents([chunk.text for chunk in chunks])
        except Exception as exc:
            raise IngestionRetryableError("Embedding provider failed; retry indexing") from exc
        self._assert_lease(lease_lost)

        if len(embeddings) != len(chunks):
            raise IngestionRetryableError("Embedding provider returned an invalid result count")

        safe_title = safe_text.splitlines()[0].removeprefix("#").strip()[:240]
        records: list[VectorRecord] = []
        for chunk, vector in zip(chunks, embeddings, strict=True):
            values = tuple(float(value) for value in vector)
            if len(values) != self._dimensions or not all(math.isfinite(value) for value in values):
                raise IngestionRetryableError("Embedding provider returned an invalid vector")
            vector_id = hashlib.sha256(
                f"{source_entry_id}:{source_version}:{chunk.ordinal}".encode("utf-8")
            ).hexdigest()
            records.append(
                VectorRecord(
                    id=vector_id,
                    values=values,
                    metadata={
                        "source_entry_id": str(source_entry_id),
                        "content_type": record.content_type.value,
                        "slug": record.slug,
                        "title": safe_title,
                        "source_version": source_version,
                        "chunk_index": chunk.ordinal,
                        "heading": chunk.heading,
                        "canonical_path": document.canonical_path,
                        "publication_status": "published",
                        "chunking_version": CHUNKING_VERSION,
                        "privacy_policy_version": self._privacy.policy_version,
                        "embedding_model_version": self._embedder.model_version,
                        "text": chunk.text,
                    },
                )
            )

        try:
            self._assert_lease(lease_lost)
            # Upsert first so a failed update never removes the last known good version.
            await self._vector_index.upsert(records)
            self._assert_lease(lease_lost)
            # Filter-based cleanup also removes orphan versions from interrupted jobs.
            await self._vector_index.delete_obsolete(source_entry_id, source_version)
            self._assert_lease(lease_lost)
            await self._states.save(
                IndexState(
                    source_entry_id=source_entry_id,
                    source_version=source_version,
                    status="indexed",
                    vector_ids=tuple(item.id for item in records),
                    updated_at=datetime.now(timezone.utc),
                ),
                lease_token,
            )
        except IngestionRetryableError:
            raise
        except Exception as exc:
            # Retrying is safe: vector IDs are deterministic and upserts are idempotent.
            raise IngestionRetryableError("Vector index update failed; retry indexing") from exc

        return IngestionResult(
            source_entry_id=source_entry_id,
            status="indexed",
            changed=True,
            vector_count=len(records),
            source_version=source_version,
        )

    async def _purge(
        self,
        source_entry_id: UUID,
        previous: IndexState | None,
        status: str,
        lease_token: UUID,
    ) -> IngestionResult:
        try:
            # Delete by source filter as well as recorded IDs: this catches orphan vectors
            # left by a worker interrupted after upsert but before state persistence.
            await self._vector_index.delete_source(source_entry_id)
            await self._states.save(
                IndexState(
                    source_entry_id=source_entry_id,
                    source_version=None,
                    status=status,
                    vector_ids=(),
                    updated_at=datetime.now(timezone.utc),
                ),
                lease_token,
            )
        except Exception as exc:
            raise IngestionRetryableError("Obsolete vectors could not be removed; retry indexing") from exc
        old_count = len(previous.vector_ids) if previous is not None else 0
        return IngestionResult(
            source_entry_id=source_entry_id,
            status=status,
            changed=old_count > 0 or previous is None or previous.status != status,
            vector_count=0,
            source_version=None,
        )
