from __future__ import annotations

import hashlib
import math
from datetime import datetime, timezone
from typing import Protocol, Sequence
from uuid import UUID

from app.ingestion.chunker import CHUNKING_VERSION, chunk_document
from app.ingestion.contracts import (
    CmsContentType,
    IndexState,
    IngestionResult,
    PublicContentRecord,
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
    async def embed_documents(self, texts: Sequence[str]) -> Sequence[Sequence[float]]: ...


class VectorIndex(Protocol):
    async def upsert(self, records: Sequence[VectorRecord]) -> None: ...
    async def delete(self, vector_ids: Sequence[str]) -> None: ...


class IndexStateRepository(Protocol):
    async def get(self, source_entry_id: UUID) -> IndexState | None: ...
    async def save(self, state: IndexState) -> None: ...


class IngestionWorker:
    """Idempotent index writer. All CMS content is re-fetched and privacy-checked."""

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
    ) -> None:
        if expected_dimensions <= 0:
            raise ValueError("expected_dimensions must be positive")
        self._source = source
        self._privacy = privacy
        self._embedder = embedder
        self._vector_index = vector_index
        self._states = state_repository
        self._dimensions = expected_dimensions
        self._max_chunk_chars = max_chunk_chars
        self._overlap_chars = overlap_chars

    async def process(self, source_entry_id: UUID, *, trace_id: str | None = None) -> IngestionResult:
        previous = await self._states.get(source_entry_id)
        record = await self._source.get_by_id(source_entry_id)

        if record is None:
            return await self._purge(source_entry_id, previous, "deleted")
        if record.status.value != "published":
            return await self._purge(source_entry_id, previous, "excluded")

        try:
            document = normalise_public_record(record)
        except ContentNormalisationError:
            return await self._purge(source_entry_id, previous, "quarantined")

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
            return await self._purge(source_entry_id, previous, "quarantined")

        safe_text = decision.safe_text
        if not safe_text:
            return await self._purge(source_entry_id, previous, "empty")

        version_material = "\n".join(
            (safe_text, self._privacy.policy_version, CHUNKING_VERSION)
        ).encode("utf-8")
        source_version = hashlib.sha256(version_material).hexdigest()

        if (
            previous is not None
            and previous.status == "indexed"
            and previous.source_version == source_version
        ):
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
            return await self._purge(source_entry_id, previous, "empty")

        try:
            embeddings = await self._embedder.embed_documents([chunk.text for chunk in chunks])
        except Exception as exc:
            raise IngestionRetryableError("Embedding provider failed; retry indexing") from exc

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
                        "text": chunk.text,
                    },
                )
            )

        try:
            # Upsert first so a failed update never removes the last known good version.
            await self._vector_index.upsert(records)
            new_ids = tuple(item.id for item in records)
            old_ids = previous.vector_ids if previous is not None else ()
            obsolete_ids = tuple(item for item in old_ids if item not in set(new_ids))
            if obsolete_ids:
                await self._vector_index.delete(obsolete_ids)
            await self._states.save(
                IndexState(
                    source_entry_id=source_entry_id,
                    source_version=source_version,
                    status="indexed",
                    vector_ids=new_ids,
                    updated_at=datetime.now(timezone.utc),
                )
            )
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
    ) -> IngestionResult:
        old_ids = previous.vector_ids if previous is not None else ()
        if old_ids:
            try:
                await self._vector_index.delete(old_ids)
            except Exception as exc:
                raise IngestionRetryableError("Obsolete vectors could not be removed; retry indexing") from exc

        await self._states.save(
            IndexState(
                source_entry_id=source_entry_id,
                source_version=None,
                status=status,
                vector_ids=(),
                updated_at=datetime.now(timezone.utc),
            )
        )
        return IngestionResult(
            source_entry_id=source_entry_id,
            status=status,
            changed=bool(old_ids) or previous is None or previous.status != status,
            vector_count=0,
            source_version=None,
        )
