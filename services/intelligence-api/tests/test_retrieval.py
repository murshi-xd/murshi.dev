from __future__ import annotations

import asyncio
import hashlib
from datetime import datetime, timezone
from uuid import uuid4

import pytest

from app.ingestion.chunker import chunk_document
from app.ingestion.contracts import (
    CmsContentStatus,
    CmsContentType,
    IndexState,
    PublicContentRecord,
    VectorMatch,
)
from app.ingestion.normalise import normalise_public_record
from app.privacy.types import OutputDlpDecision, SanitizedChatRequest
from app.retrieval.ranking import bm25_ranks, reciprocal_rank_fusion
from app.retrieval.service import RetrievalService, RetrievalUnavailable


MODEL_VERSION = "amazon.titan-embed-text-v2:0:dimensions=256:normalize=true"
POLICY_VERSION = "privacy-v1.0.0"


class FakePrivacy:
    policy_version = POLICY_VERSION

    def __init__(self, *, fail: bool = False) -> None:
        self.fail = fail

    def sanitize_output(self, text: str, **kwargs) -> OutputDlpDecision:
        del kwargs
        if self.fail:
            return OutputDlpDecision(
                allowed=False,
                safe_text=None,
                code="OUTPUT_DLP_UNAVAILABLE",
                entity_counts=(),
            )
        return OutputDlpDecision(
            allowed=True,
            safe_text=text,
            code=None,
            entity_counts=(),
        )


class FakeEmbedder:
    model_version = MODEL_VERSION
    dimensions = 256

    def __init__(self) -> None:
        self.queries: list[str] = []

    async def embed_documents(self, texts):
        self.queries.extend(texts)
        return [[0.01] * self.dimensions for _ in texts]


class FakeVectorIndex:
    def __init__(self, matches: list[VectorMatch]) -> None:
        self.matches = matches
        self.requested_top_k: int | None = None

    async def query(self, vector, *, top_k: int = 20):
        assert len(vector) == 256
        self.requested_top_k = top_k
        return self.matches[:top_k]


class FakeSource:
    def __init__(self, record: PublicContentRecord | None) -> None:
        self.record = record

    async def get_by_id(self, entry_id):
        if self.record is None or self.record.id != entry_id:
            return None
        return self.record


class FakeStates:
    def __init__(self, state: IndexState | None) -> None:
        self.state = state

    async def get(self, source_entry_id):
        if self.state is None or self.state.source_entry_id != source_entry_id:
            return None
        return self.state


def published_record(*, body: str = "The retrieval service validates the current published CMS version.") -> PublicContentRecord:
    return PublicContentRecord(
        id=uuid4(),
        content_type=CmsContentType.PROJECT,
        slug="retrieval-engine",
        title="Retrieval Engine",
        summary="A read-only public knowledge retrieval service.",
        description=None,
        status=CmsContentStatus.PUBLISHED,
        parent_id=None,
        content={"implementation": body},
        tags=["retrieval", "security"],
        published_at=datetime(2026, 12, 1, tzinfo=timezone.utc),
        updated_at=datetime(2026, 12, 29, tzinfo=timezone.utc),
    )


def build_version(record: PublicContentRecord) -> tuple[str, str, str, int]:
    document = normalise_public_record(record)
    safe_text = document.text
    version = hashlib.sha256(
        "\n".join((safe_text, POLICY_VERSION, "section-chunker-v1", MODEL_VERSION)).encode()
    ).hexdigest()
    chunks = chunk_document(safe_text)
    safe_title = safe_text.splitlines()[0].removeprefix("#").strip()[:240]
    return version, document.canonical_path, safe_title, len(chunks)


def build_match(record: PublicContentRecord, *, score: float = 0.82) -> VectorMatch:
    version, path, title, chunk_count = build_version(record)
    chunks = chunk_document(normalise_public_record(record).text)
    assert chunk_count > 0
    chunk = chunks[0]
    return VectorMatch(
        id="vector-current-1",
        score=score,
        metadata={
            "source_entry_id": str(record.id),
            "source_version": version,
            "content_type": record.content_type.value,
            "slug": record.slug,
            "title": title,
            "canonical_path": path,
            "chunk_index": chunk.ordinal,
            "heading": chunk.heading,
            "publication_status": "published",
            "text": chunk.text,
        },
    )


def sanitized_request(query: str = "How does retrieval validate versions?") -> SanitizedChatRequest:
    return SanitizedChatRequest(
        conversation_id=None,
        page_path="/",
        mode="general",
        message=query,
        history=(),
        policy_version=POLICY_VERSION,
        entity_counts=(),
    )


def service_for(
    record: PublicContentRecord | None,
    match: VectorMatch,
    *,
    state_version: str | None = None,
    privacy: FakePrivacy | None = None,
):
    version, _, _, _ = build_version(record) if record is not None else ("0" * 64, "", "", 0)
    states = FakeStates(
        IndexState(
            source_entry_id=record.id if record else uuid4(),
            source_version=state_version or version,
            status="indexed",
            vector_ids=(),
            updated_at=datetime(2026, 12, 29, tzinfo=timezone.utc),
        )
        if record is not None
        else None
    )
    embedder = FakeEmbedder()
    service = RetrievalService(
        source=FakeSource(record),
        states=states,
        privacy=privacy or FakePrivacy(),
        embedder=embedder,
        vector_index=FakeVectorIndex([match]),
        min_vector_score=0.35,
    )
    return service, embedder


def test_retrieval_returns_only_current_published_chunks_with_provenance() -> None:
    record = published_record()
    match = build_match(record)
    service, _ = service_for(record, match)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-current")
    )

    assert response.decision == "answerable"
    assert len(response.evidence) == 1
    evidence = response.evidence[0]
    assert evidence.title == "Retrieval Engine"
    assert evidence.canonical_path == "/projects/retrieval-engine"
    assert evidence.heading
    assert evidence.citation_id.startswith("EVD-")
    assert evidence.source_version == match.metadata["source_version"][:12]
    assert response.trace.namespace == "public"
    assert response.trace.index_alias == "murshi-public-content"
    assert response.trace.evidence_count == 1


def test_retrieval_rejects_a_source_version_that_changed_in_cms() -> None:
    old_record = published_record()
    match = build_match(old_record)
    changed_record = old_record.model_copy(
        update={"content": {"implementation": "The source was changed after indexing."}}
    )
    service, _ = service_for(changed_record, match)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-stale")
    )

    assert response.decision == "no_answer"
    assert response.no_answer_reason == "no_current_published_sources"
    assert response.evidence == []
    assert response.trace.stale_rejected_count == 1


def test_retrieval_rejects_unpublished_or_missing_cms_sources() -> None:
    record = published_record()
    match = build_match(record)
    service, _ = service_for(None, match)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-unpublished")
    )

    assert response.decision == "no_answer"
    assert response.no_answer_reason == "no_current_published_sources"
    assert response.evidence == []


def test_retrieval_rejects_when_active_index_state_version_disagrees() -> None:
    record = published_record()
    match = build_match(record)
    service, _ = service_for(record, match, state_version="a" * 64)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-state")
    )

    assert response.decision == "no_answer"
    assert response.evidence == []
    assert response.trace.stale_rejected_count == 1


def test_retrieval_rejects_modified_chunk_metadata() -> None:
    record = published_record()
    match = build_match(record)
    bad_metadata = dict(match.metadata)
    bad_metadata["text"] = "An attacker-controlled replacement passage."
    bad_match = VectorMatch(id=match.id, score=match.score, metadata=bad_metadata)
    service, _ = service_for(record, bad_match)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-chunk")
    )

    assert response.decision == "no_answer"
    assert response.no_answer_reason == "no_current_published_sources"


def test_low_similarity_returns_explicit_no_answer() -> None:
    record = published_record()
    match = build_match(record, score=0.1)
    service, _ = service_for(record, match)

    response = asyncio.run(
        service.retrieve(sanitized_request(), top_k=6, trace_id="trace-low")
    )

    assert response.decision == "no_answer"
    assert response.no_answer_reason == "low_relevance"
    assert response.evidence == []


def test_query_embedding_receives_only_the_sanitised_capability_text() -> None:
    record = published_record()
    service, embedder = service_for(record, build_match(record))
    safe_query = "Show [EMAIL_ADDRESS] details about retrieval."
    asyncio.run(service.retrieve(sanitized_request(safe_query), top_k=3, trace_id="trace-pii"))

    assert embedder.queries == [safe_query]
    assert "visitor.private@example.com" not in embedder.queries[0]


def test_retrieval_fails_closed_when_current_source_privacy_scan_fails() -> None:
    record = published_record()
    service, _ = service_for(
        record,
        build_match(record),
        privacy=FakePrivacy(fail=True),
    )

    with pytest.raises(RetrievalUnavailable):
        asyncio.run(
            service.retrieve(sanitized_request(), top_k=6, trace_id="trace-privacy-fail")
        )


def test_retrieval_rejects_untyped_raw_query_input() -> None:
    record = published_record()
    service, _ = service_for(record, build_match(record))

    with pytest.raises(TypeError):
        asyncio.run(service.retrieve("raw visitor query", top_k=6, trace_id="trace-raw"))


def test_lexical_reranker_uses_query_terms_within_dense_candidates() -> None:
    ranks = bm25_ranks(
        "postgres version validation",
        [
            "The project uses a Postgres database and checks version freshness.",
            "A different page explains frontend component styling.",
            "Postgres validation checks the current version before retrieval.",
        ],
    )

    assert ranks[2] == 1
    assert ranks[0] == 2
    assert reciprocal_rank_fusion(1, 1) > reciprocal_rank_fusion(1, None)
