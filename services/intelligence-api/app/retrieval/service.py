from __future__ import annotations

import asyncio
import hashlib
import logging
import math
import re
from dataclasses import dataclass
from typing import Protocol, Sequence
from uuid import UUID

from app.ingestion.chunker import chunk_document
from app.ingestion.contracts import CmsContentType, DocumentChunk, PublicContentRecord, VectorMatch
from app.ingestion.normalise import ContentNormalisationError, normalise_public_record
from app.ingestion.source import PublicContentSource
from app.privacy.types import OutputDlpDecision, SanitizedChatRequest
from app.retrieval.ranking import bm25_ranks, reciprocal_rank_fusion
from app.schemas import RetrievalEvidenceResponse, RetrievalResponse, RetrievalTraceResponse


logger = logging.getLogger("murshi.retrieval")
_SOURCE_VERSION = re.compile(r"^[a-f0-9]{64}$")
_MAX_CANDIDATES = 50
_MAX_SOURCE_VALIDATION_CONCURRENCY = 8
_DEFAULT_MIN_VECTOR_SCORE = 0.35


class RetrievalUnavailable(RuntimeError):
    """A dependency or privacy control failed; no evidence is returned."""


class QueryEmbedder(Protocol):
    model_version: str

    async def embed_documents(self, texts: Sequence[str]) -> Sequence[Sequence[float]]: ...


class QueryVectorIndex(Protocol):
    async def query(self, vector: Sequence[float], *, top_k: int = 20) -> Sequence[VectorMatch]: ...


class IndexStateReader(Protocol):
    async def get(self, source_entry_id: UUID): ...


class RetrievalPrivacyScanner(Protocol):
    policy_version: str

    def sanitize_output(
        self,
        text: str,
        *,
        trace_id: str | None = None,
        allowed_public_person_names: Sequence[str] = (),
    ) -> OutputDlpDecision: ...


@dataclass(frozen=True, slots=True)
class _Candidate:
    vector_id: str
    vector_score: float
    source_entry_id: UUID
    source_version: str
    content_type: str
    slug: str
    title: str
    canonical_path: str
    chunk_index: int
    heading: str
    text: str


@dataclass(frozen=True, slots=True)
class _CurrentSource:
    record: PublicContentRecord
    source_version: str
    safe_title: str
    canonical_path: str
    chunks: tuple[DocumentChunk, ...]


class RetrievalService:
    """Retrieve public evidence and reject anything not current in CMS and index state."""

    def __init__(
        self,
        *,
        source: PublicContentSource,
        states: IndexStateReader,
        privacy: RetrievalPrivacyScanner,
        embedder: QueryEmbedder,
        vector_index: QueryVectorIndex,
        min_vector_score: float = _DEFAULT_MIN_VECTOR_SCORE,
    ) -> None:
        if not math.isfinite(min_vector_score) or not -1 <= min_vector_score <= 1:
            raise ValueError("min_vector_score must be finite and between -1 and 1")
        model_version = getattr(embedder, "model_version", "")
        if not isinstance(model_version, str) or not model_version.strip() or len(model_version) > 128:
            raise ValueError("embedder must expose a stable model_version")
        self._source = source
        self._states = states
        self._privacy = privacy
        self._embedder = embedder
        self._vector_index = vector_index
        self._min_vector_score = min_vector_score

    async def retrieve(
        self,
        request: SanitizedChatRequest,
        *,
        top_k: int,
        trace_id: str,
    ) -> RetrievalResponse:
        if not isinstance(request, SanitizedChatRequest):
            raise TypeError("retrieval requires a SanitizedChatRequest capability")
        if not 1 <= top_k <= 12:
            raise ValueError("top_k must be between 1 and 12")
        query = request.message
        if not query.strip():
            raise ValueError("sanitised query cannot be empty")

        try:
            embeddings = await self._embedder.embed_documents([query])
            if len(embeddings) != 1:
                raise RetrievalUnavailable("Query embedding response was invalid")
            vector = tuple(float(value) for value in embeddings[0])
            if not vector or not all(math.isfinite(value) for value in vector):
                raise RetrievalUnavailable("Query embedding response was invalid")
            expected_dimensions = getattr(self._embedder, "dimensions", None)
            if expected_dimensions is not None and len(vector) != expected_dimensions:
                raise RetrievalUnavailable("Query embedding dimensions do not match the configured index")
            dense = await self._vector_index.query(
                vector,
                top_k=min(_MAX_CANDIDATES, max(20, top_k * 4)),
            )
        except RetrievalUnavailable:
            raise
        except Exception:
            raise RetrievalUnavailable("Retrieval providers are temporarily unavailable") from None

        candidates = self._parse_candidates(dense)
        if not candidates:
            return self._response(
                trace_id=trace_id, decision="no_answer", reason="no_candidates",
                evidence=[], dense_count=len(dense), relevant_count=0, stale_count=0,
            )

        relevant = [
            candidate for candidate in candidates
            if candidate.vector_score >= self._min_vector_score
        ]
        if not relevant:
            return self._response(
                trace_id=trace_id, decision="no_answer", reason="low_relevance",
                evidence=[], dense_count=len(candidates), relevant_count=0, stale_count=0,
            )

        lexical = bm25_ranks(query, [candidate.text for candidate in relevant])
        dense_ranks = {
            candidate.vector_id: rank
            for rank, candidate in enumerate(
                sorted(relevant, key=lambda item: (-item.vector_score, item.vector_id)),
                start=1,
            )
        }
        lexical_ranks = {relevant[index].vector_id: rank for index, rank in lexical.items()}

        source_ids = sorted({candidate.source_entry_id for candidate in relevant}, key=str)
        semaphore = asyncio.Semaphore(_MAX_SOURCE_VALIDATION_CONCURRENCY)

        async def load_source(source_id: UUID) -> tuple[UUID, _CurrentSource | None]:
            async with semaphore:
                return source_id, await self._load_current_source(source_id, trace_id)

        try:
            loaded = await asyncio.gather(*(load_source(source_id) for source_id in source_ids))
        except RetrievalUnavailable:
            raise
        except Exception:
            raise RetrievalUnavailable("Current source validation is temporarily unavailable") from None
        current_sources = dict(loaded)

        evidence: list[tuple[float, RetrievalEvidenceResponse]] = []
        stale_count = 0
        for candidate in relevant:
            current = current_sources.get(candidate.source_entry_id)
            if current is None or not self._candidate_matches_current(candidate, current):
                stale_count += 1
                continue

            dense_rank = dense_ranks[candidate.vector_id]
            lexical_rank = lexical_ranks.get(candidate.vector_id)
            fusion_score = reciprocal_rank_fusion(dense_rank, lexical_rank)
            citation_hash = hashlib.sha256(
                f"{candidate.source_entry_id}:{candidate.source_version}:{candidate.chunk_index}".encode()
            ).hexdigest()[:12]
            chunk = current.chunks[candidate.chunk_index]
            item = RetrievalEvidenceResponse(
                citation_id=f"EVD-{citation_hash}",
                title=current.safe_title,
                content_type=candidate.content_type,
                slug=candidate.slug,
                canonical_path=current.canonical_path,
                heading=chunk.heading,
                chunk_index=chunk.ordinal,
                excerpt=chunk.text[:900],
                vector_score=candidate.vector_score,
                lexical_rank=lexical_rank,
                fusion_score=fusion_score,
                source_version=candidate.source_version[:12],
                source_updated_at=current.record.updated_at.isoformat(),
            )
            evidence.append((fusion_score, item))

        evidence.sort(key=lambda item: (-item[0], -item[1].vector_score, item[1].citation_id))
        final_evidence = [item for _, item in evidence[:top_k]]
        if not final_evidence:
            return self._response(
                trace_id=trace_id, decision="no_answer",
                reason="no_current_published_sources", evidence=[],
                dense_count=len(candidates), relevant_count=len(relevant), stale_count=stale_count,
            )

        response = self._response(
            trace_id=trace_id, decision="answerable", reason=None,
            evidence=final_evidence, dense_count=len(candidates),
            relevant_count=len(relevant), stale_count=stale_count,
        )
        logger.info(
            "retrieval_complete trace_id=%s decision=%s dense_candidates=%d relevant_candidates=%d "
            "stale_rejected=%d evidence_count=%d namespace=public strategy=dense_bm25_rrf_v1",
            trace_id, response.decision, len(candidates), len(relevant),
            stale_count, len(final_evidence),
        )
        return response

    def _parse_candidates(self, matches: Sequence[VectorMatch]) -> list[_Candidate]:
        candidates: list[_Candidate] = []
        seen: set[str] = set()
        allowed_types = {item.value for item in CmsContentType}
        for match in matches[:_MAX_CANDIDATES]:
            if not isinstance(match, VectorMatch) or not isinstance(match.id, str) or match.id in seen:
                continue
            seen.add(match.id)
            metadata = match.metadata
            if not isinstance(metadata, dict):
                continue
            try:
                source_id = UUID(metadata["source_entry_id"])
                source_version = metadata["source_version"]
                content_type = metadata["content_type"]
                slug = metadata["slug"]
                title = metadata["title"]
                canonical_path = metadata["canonical_path"]
                chunk_index = metadata["chunk_index"]
                heading = metadata["heading"]
                text = metadata["text"]
                if isinstance(match.score, bool):
                    continue
                score = float(match.score)
            except (KeyError, TypeError, ValueError, AttributeError):
                continue
            if (
                metadata.get("publication_status") != "published"
                or not isinstance(source_version, str)
                or _SOURCE_VERSION.fullmatch(source_version) is None
                or not isinstance(content_type, str)
                or content_type not in allowed_types
                or not isinstance(slug, str)
                or re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) is None
                or not isinstance(title, str)
                or not title.strip()
                or len(title) > 240
                or not isinstance(canonical_path, str)
                or not canonical_path.startswith("/")
                or canonical_path.startswith("//")
                or type(chunk_index) is not int
                or chunk_index < 0
                or not isinstance(heading, str)
                or len(heading) > 160
                or not isinstance(text, str)
                or not text.strip()
                or len(text) > 1_800
                or not math.isfinite(score)
                or score < -1
                or score > 1
            ):
                continue
            candidates.append(_Candidate(
                vector_id=match.id, vector_score=score, source_entry_id=source_id,
                source_version=source_version, content_type=content_type, slug=slug,
                title=title, canonical_path=canonical_path, chunk_index=chunk_index,
                heading=heading, text=text,
            ))
        return sorted(candidates, key=lambda item: (-item.vector_score, item.vector_id))

    async def _load_current_source(
        self,
        source_id: UUID,
        trace_id: str,
    ) -> _CurrentSource | None:
        record, state = await asyncio.gather(
            self._source.get_by_id(source_id),
            self._states.get(source_id),
        )
        if (
            record is None
            or record.status.value != "published"
            or state is None
            or state.status != "indexed"
            or not state.source_version
        ):
            return None

        try:
            document = normalise_public_record(record)
        except ContentNormalisationError:
            return None
        allowed_names = (record.title,) if record.content_type == CmsContentType.PROFILE else ()
        decision = self._privacy.sanitize_output(
            document.text,
            trace_id=trace_id,
            allowed_public_person_names=allowed_names,
        )
        if not decision.allowed:
            if decision.code in {
                "OUTPUT_DLP_UNAVAILABLE",
                "PRIVACY_AUDIT_UNAVAILABLE",
                "OUTPUT_DLP_VERIFICATION_FAILED",
            }:
                raise RetrievalUnavailable("Source privacy validation is unavailable")
            return None
        safe_text = decision.safe_text
        if not safe_text:
            return None

        source_version = hashlib.sha256(
            "\n".join((
                safe_text,
                self._privacy.policy_version,
                "section-chunker-v1",
                self._embedder.model_version,
            )).encode("utf-8")
        ).hexdigest()
        if source_version != state.source_version:
            return None
        chunks = tuple(chunk_document(safe_text))
        if not chunks:
            return None
        safe_title = safe_text.splitlines()[0].removeprefix("#").strip()[:240]
        return _CurrentSource(
            record=record,
            source_version=source_version,
            safe_title=safe_title,
            canonical_path=document.canonical_path,
            chunks=chunks,
        )

    @staticmethod
    def _candidate_matches_current(
        candidate: _Candidate,
        current: _CurrentSource,
    ) -> bool:
        if (
            candidate.source_version != current.source_version
            or candidate.content_type != current.record.content_type.value
            or candidate.slug != current.record.slug
            or candidate.title != current.safe_title
            or candidate.canonical_path != current.canonical_path
            or candidate.chunk_index >= len(current.chunks)
        ):
            return False
        chunk = current.chunks[candidate.chunk_index]
        return chunk.heading == candidate.heading and chunk.text == candidate.text

    def _response(
        self,
        *,
        trace_id: str,
        decision: str,
        reason: str | None,
        evidence: list[RetrievalEvidenceResponse],
        dense_count: int,
        relevant_count: int,
        stale_count: int,
    ) -> RetrievalResponse:
        return RetrievalResponse(
            decision=decision,
            no_answer_reason=reason,
            evidence=evidence,
            trace=RetrievalTraceResponse(
                trace_id=trace_id,
                index_alias="murshi-public-content",
                namespace="public",
                retrieval_strategy="dense-recall+bm25-rerank+rrf-v1",
                embedding_model_version=self._embedder.model_version,
                privacy_policy_version=self._privacy.policy_version,
                dense_candidate_count=dense_count,
                relevant_candidate_count=relevant_count,
                stale_rejected_count=stale_count,
                evidence_count=len(evidence),
                min_vector_score=self._min_vector_score,
            ),
        )
