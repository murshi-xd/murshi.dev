from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from uuid import UUID, uuid4

import httpx
import pytest

from app.ingestion.chunker import chunk_document
from app.ingestion.contracts import (
    CmsContentStatus,
    CmsContentType,
    PublicContentRecord,
)
from app.ingestion.normalise import ContentNormalisationError, normalise_public_record
from app.ingestion.source import CmsReadError, SupabasePublicContentSource
from app.ingestion.worker import IngestionRetryableError, IngestionWorker
from app.privacy.types import OutputDlpDecision


ENTRY_ID = UUID("47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e")


def make_record(
    *,
    status: CmsContentStatus = CmsContentStatus.PUBLISHED,
    summary: str = "A public healthcare platform.",
    content: dict | None = None,
) -> PublicContentRecord:
    return PublicContentRecord(
        id=ENTRY_ID,
        content_type=CmsContentType.PROJECT,
        slug="saha",
        title="SAHA",
        summary=summary,
        description=None,
        status=status,
        parent_id=None,
        content=content or {
            "context": "A workflow platform.",
            "caseStudy": {
                "challenge": "Manual booking.",
                "approach": "A structured application workflow.",
            },
            "email": "private@example.com",
        },
        tags=["healthcare", "engineering"],
        published_at=None,
        updated_at=datetime(2026, 12, 1, tzinfo=timezone.utc),
    )


class FakeSource:
    def __init__(self, record: PublicContentRecord | None) -> None:
        self.record = record

    async def get_by_id(self, entry_id: UUID):
        assert entry_id == ENTRY_ID
        return self.record


class FakePrivacy:
    policy_version = "test-privacy-v1"

    def __init__(self) -> None:
        self.calls = 0
        self.block = False
        self.unavailable = False

    def sanitize_output(self, text, *, trace_id=None, allowed_public_person_names=()):
        del trace_id, allowed_public_person_names
        self.calls += 1
        if self.unavailable:
            return OutputDlpDecision(False, None, "OUTPUT_DLP_UNAVAILABLE", ())
        if self.block:
            return OutputDlpDecision(False, None, "OUTPUT_SECRET_DETECTED", ())
        return OutputDlpDecision(
            True,
            text.replace("private@example.com", "[EMAIL_ADDRESS]"),
            None,
            (("EMAIL_ADDRESS", 1),) if "private@example.com" in text else (),
        )


class FakeEmbedder:
    def __init__(self) -> None:
        self.calls = 0
        self.model_version = "test-embedding-v1"

    async def embed_documents(self, texts):
        self.calls += 1
        return [[0.1, 0.2, 0.3] for _ in texts]


class FakeVectorIndex:
    def __init__(self) -> None:
        self.records = {}
        self.upsert_calls = 0
        self.deleted = []

    async def upsert(self, records):
        self.upsert_calls += 1
        self.records.update({record.id: record for record in records})

    async def delete_obsolete(self, source_entry_id, keep_source_version):
        obsolete = [
            vector_id
            for vector_id, record in self.records.items()
            if record.metadata["source_entry_id"] == str(source_entry_id)
            and record.metadata["source_version"] != keep_source_version
        ]
        await self.delete(obsolete)

    async def delete_source(self, source_entry_id):
        matching = [
            vector_id
            for vector_id, record in self.records.items()
            if record.metadata["source_entry_id"] == str(source_entry_id)
        ]
        await self.delete(matching)

    async def delete(self, vector_ids):
        self.deleted.extend(vector_ids)
        for vector_id in vector_ids:
            self.records.pop(vector_id, None)


class FakeStates:
    def __init__(self) -> None:
        self.states = {}
        self.leases = {}

    async def acquire_lease(self, source_entry_id, lease_token, lease_seconds):
        del lease_seconds
        if source_entry_id in self.leases:
            return False
        self.leases[source_entry_id] = lease_token
        return True

    async def renew_lease(self, source_entry_id, lease_token, lease_seconds):
        del lease_seconds
        return self.leases.get(source_entry_id) == lease_token

    async def release_lease(self, source_entry_id, lease_token):
        if self.leases.get(source_entry_id) == lease_token:
            self.leases.pop(source_entry_id, None)

    async def get(self, source_entry_id):
        return self.states.get(source_entry_id)

    async def save(self, state, lease_token):
        if self.leases.get(state.source_entry_id) != lease_token:
            raise RuntimeError("stale index lease")
        self.states[state.source_entry_id] = state


def make_worker(source, privacy=None, embedder=None, index=None, states=None):
    privacy = privacy or FakePrivacy()
    embedder = embedder or FakeEmbedder()
    index = index or FakeVectorIndex()
    states = states or FakeStates()
    worker = IngestionWorker(
        source=source,
        privacy=privacy,
        embedder=embedder,
        vector_index=index,
        state_repository=states,
        expected_dimensions=3,
        max_chunk_chars=600,
        overlap_chars=60,
    )
    return worker, privacy, embedder, index, states


def test_public_record_normalisation_omits_sensitive_and_internal_fields():
    record = make_record()
    document = normalise_public_record(record)

    assert document.canonical_path == "/projects/saha"
    assert "Manual booking." in document.text
    assert "private@example.com" not in document.text
    assert "private@example.com" not in repr(document)


def test_lesson_route_requires_a_valid_parent_course_slug():
    record = make_record()
    lesson = record.model_copy(
        update={
            "content_type": CmsContentType.LESSON,
            "content": {"moduleSlug": "intro", "blocks": []},
        }
    )
    with pytest.raises(ContentNormalisationError):
        normalise_public_record(lesson)


def test_chunker_preserves_headings_and_enforces_size_with_overlap():
    text = "# Main title\n\n## Architecture\n\n" + ("A useful paragraph with enough context. " * 90)
    chunks = chunk_document(text, max_chars=500, overlap_chars=50)

    assert len(chunks) > 1
    assert all(len(chunk.text) <= 500 for chunk in chunks)
    assert all(chunk.heading == "Architecture" for chunk in chunks)
    assert all(chunk.text.startswith("## Architecture") for chunk in chunks)


def test_worker_indexes_only_public_content_and_is_idempotent():
    worker, privacy, embedder, index, states = make_worker(FakeSource(make_record()))

    first = asyncio.run(worker.process(ENTRY_ID, trace_id="ingest-1"))
    second = asyncio.run(worker.process(ENTRY_ID, trace_id="ingest-2"))

    assert first.status == "indexed"
    assert first.changed is True
    assert second.status == "unchanged"
    assert second.changed is False
    assert embedder.calls == 1
    assert index.upsert_calls == 1
    # Every CMS event triggers a fresh privacy scan; idempotency skips embeddings/upserts.
    assert privacy.calls == 2
    assert states.states[ENTRY_ID].status == "indexed"
    assert all(item.metadata["publication_status"] == "published" for item in index.records.values())
    assert all("private@example.com" not in item.metadata["text"] for item in index.records.values())


def test_worker_replaces_old_chunks_after_content_update():
    source = FakeSource(make_record())
    worker, _, _, index, states = make_worker(source)

    first = asyncio.run(worker.process(ENTRY_ID))
    old_ids = set(states.states[ENTRY_ID].vector_ids)
    source.record = make_record(summary="A newer public platform description.")

    second = asyncio.run(worker.process(ENTRY_ID))
    new_ids = set(states.states[ENTRY_ID].vector_ids)

    assert first.source_version != second.source_version
    assert old_ids.isdisjoint(new_ids)
    assert set(index.records) == new_ids
    assert old_ids.issubset(set(index.deleted))



def test_embedding_model_version_change_forces_reindex():
    source = FakeSource(make_record())
    worker, _, embedder, index, states = make_worker(source)

    first = asyncio.run(worker.process(ENTRY_ID))
    embedder.model_version = "test-embedding-v2"
    second = asyncio.run(worker.process(ENTRY_ID))

    assert first.source_version != second.source_version
    assert embedder.calls == 2
    assert index.upsert_calls == 2
    assert set(index.records) == set(states.states[ENTRY_ID].vector_ids)
    assert all(
        item.metadata["embedding_model_version"] == "test-embedding-v2"
        for item in index.records.values()
    )

def test_unpublished_record_removes_existing_vectors():
    source = FakeSource(make_record())
    worker, _, _, index, states = make_worker(source)
    asyncio.run(worker.process(ENTRY_ID))
    source.record = make_record(status=CmsContentStatus.ARCHIVED)

    result = asyncio.run(worker.process(ENTRY_ID))

    assert result.status == "excluded"
    assert not index.records
    assert states.states[ENTRY_ID].vector_ids == ()


def test_missing_record_removes_existing_vectors():
    source = FakeSource(make_record())
    worker, _, _, index, states = make_worker(source)
    asyncio.run(worker.process(ENTRY_ID))
    source.record = None

    result = asyncio.run(worker.process(ENTRY_ID))

    assert result.status == "deleted"
    assert not index.records
    assert states.states[ENTRY_ID].status == "deleted"


def test_secret_detection_quarantines_record_and_removes_old_vectors():
    source = FakeSource(make_record())
    worker, privacy, _, index, states = make_worker(source)
    asyncio.run(worker.process(ENTRY_ID))
    privacy.block = True

    result = asyncio.run(worker.process(ENTRY_ID))

    assert result.status == "quarantined"
    assert not index.records
    assert states.states[ENTRY_ID].status == "quarantined"


def test_privacy_pipeline_unavailability_is_retryable_and_does_not_embed():
    source = FakeSource(make_record())
    worker, privacy, embedder, index, states = make_worker(source)
    privacy.unavailable = True

    with pytest.raises(IngestionRetryableError):
        asyncio.run(worker.process(ENTRY_ID))

    assert embedder.calls == 0
    assert index.upsert_calls == 0
    assert ENTRY_ID not in states.states
    assert not states.leases


def test_concurrent_job_for_same_source_cannot_acquire_second_lease():
    source = FakeSource(make_record())
    worker, _, _, _, states = make_worker(source)
    first_token = uuid4()
    assert asyncio.run(states.acquire_lease(ENTRY_ID, first_token, 300))

    with pytest.raises(IngestionRetryableError):
        asyncio.run(worker.process(ENTRY_ID))

    assert states.leases[ENTRY_ID] == first_token


def test_embedding_dimension_mismatch_fails_closed_before_vector_upsert():
    class BadEmbedder:
        model_version = "bad-embedding-v1"

        async def embed_documents(self, texts):
            return [[0.1, 0.2] for _ in texts]

    worker, _, _, index, states = make_worker(
        FakeSource(make_record()),
        embedder=BadEmbedder(),
    )
    with pytest.raises(IngestionRetryableError):
        asyncio.run(worker.process(ENTRY_ID))
    assert index.upsert_calls == 0
    assert not states.leases


def test_supabase_source_requests_published_projection_only():
    requested = {}

    def handler(request: httpx.Request) -> httpx.Response:
        requested["url"] = str(request.url)
        requested["headers"] = request.headers
        return httpx.Response(200, json=[])

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        source = SupabasePublicContentSource(
            "https://example.supabase.co",
            "sb_publishable_test",
            client=client,
        )
        result = await source.get_by_id(ENTRY_ID)
        await client.aclose()
        return result

    assert asyncio.run(exercise()) is None
    assert "status=eq.published" in requested["url"]
    assert "content_revisions" not in requested["url"]
    assert requested["headers"]["apikey"] == "sb_publishable_test"
    assert "authorization" not in requested["headers"]


def test_supabase_source_rejects_invalid_cms_payload_without_echoing_it():
    def handler(request: httpx.Request) -> httpx.Response:
        del request
        return httpx.Response(200, json=[{"status": "draft", "content": {"email": "sensitive@example.com"}}])

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        source = SupabasePublicContentSource(
            "https://example.supabase.co",
            "sb_publishable_test",
            client=client,
        )
        try:
            await source.get_by_id(ENTRY_ID)
        finally:
            await client.aclose()

    with pytest.raises(CmsReadError) as captured:
        asyncio.run(exercise())
    assert "sensitive@example.com" not in str(captured.value)
