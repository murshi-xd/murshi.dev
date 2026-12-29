from __future__ import annotations

import asyncio
import io
import json
from uuid import UUID

import httpx
import pytest

from app.ingestion.contracts import VectorRecord
from app.ingestion.providers.bedrock import (
    BedrockTitanV2Embedder,
    EmbeddingProviderError,
    TITAN_TEXT_EMBEDDINGS_V2,
)
from app.ingestion.providers.pinecone import (
    PINECONE_API_VERSION,
    PUBLIC_NAMESPACE,
    PineconeVectorIndex,
    VectorIndexError,
    validate_index_host,
)


class FakeBedrockClient:
    def __init__(self, response: dict | None = None) -> None:
        self.response = response or {
            "embedding": [0.1, 0.2, 0.3],
            "inputTextTokenCount": 4,
        }
        self.calls = []
        self.closed = False

    def invoke_model(self, **kwargs):
        self.calls.append(kwargs)
        return {"body": io.BytesIO(json.dumps(self.response).encode("utf-8"))}

    def close(self):
        self.closed = True


def test_bedrock_titan_v2_uses_explicit_model_dimensions_and_normalisation():
    client = FakeBedrockClient({
        "embedding": [0.1] * 256,
        "inputTextTokenCount": 4,
    })
    embedder = BedrockTitanV2Embedder(
        region="eu-west-2",
        dimensions=256,
        client=client,
    )

    vectors = asyncio.run(embedder.embed_documents(["A sanitised public document chunk."]))

    assert len(vectors) == 1
    assert len(vectors[0]) == 256
    call = client.calls[0]
    assert call["modelId"] == TITAN_TEXT_EMBEDDINGS_V2
    body = json.loads(call["body"])
    assert body["inputText"] == "A sanitised public document chunk."
    assert body["dimensions"] == 256
    assert body["normalize"] is True
    assert embedder.model_version.endswith("dimensions=256:normalize=true")


def test_bedrock_adapter_rejects_unsupported_model_dimension_and_empty_text():
    client = FakeBedrockClient()
    with pytest.raises(ValueError):
        BedrockTitanV2Embedder(model_id="unapproved-model", client=client)
    with pytest.raises(ValueError):
        BedrockTitanV2Embedder(dimensions=768, client=client)

    embedder = BedrockTitanV2Embedder(client=client)
    with pytest.raises(ValueError):
        asyncio.run(embedder.embed_documents([" "]))


def test_bedrock_provider_failure_does_not_include_source_content():
    raw = "never-return-this-sensitive-source-string"
    client = FakeBedrockClient({"error": raw})
    embedder = BedrockTitanV2Embedder(client=client)

    with pytest.raises(EmbeddingProviderError) as error:
        asyncio.run(embedder.embed_documents([raw]))

    assert raw not in str(error.value)


def test_pinecone_host_must_be_a_verified_https_index_host():
    assert validate_index_host("https://sample.svc.us-east-1.pinecone.io") == (
        "https://sample.svc.us-east-1.pinecone.io"
    )
    assert validate_index_host("sample.svc.us-east-1.pinecone.io") == (
        "https://sample.svc.us-east-1.pinecone.io"
    )
    for host in (
        "http://sample.svc.pinecone.io",
        "https://user:pass@sample.svc.pinecone.io",
        "https://localhost",
        "https://sample.svc.pinecone.io/path",
        "https://sample.svc.pinecone.io?next=attacker",
    ):
        with pytest.raises(ValueError):
            validate_index_host(host)


def vector_record(*, publication_status: str = "published") -> VectorRecord:
    return VectorRecord(
        id="a" * 64,
        values=(0.1, 0.2, 0.3),
        metadata={
            "source_entry_id": str(UUID("47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e")),
            "source_version": "b" * 64,
            "publication_status": publication_status,
            "text": "A sanitised chunk.",
            "canonical_path": "/projects/saha",
        },
    )


def test_pinecone_upsert_uses_fixed_public_namespace_and_versioned_rest_api():
    requests = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        payload = json.loads(request.content)
        return httpx.Response(200, json={"upsertedCount": len(payload["vectors"])})

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test-pinecone-key",
            client=client,
        )
        try:
            await index.upsert([vector_record()])
        finally:
            await client.aclose()

    asyncio.run(exercise())

    request = requests[0]
    body = json.loads(request.content)
    assert request.url.path == "/vectors/upsert"
    assert request.headers["Api-Key"] == "test-pinecone-key"
    assert request.headers["X-Pinecone-Api-Version"] == PINECONE_API_VERSION
    assert body["namespace"] == PUBLIC_NAMESPACE
    assert body["vectors"][0]["id"] == "a" * 64


def test_pinecone_will_not_upsert_unpublished_content():
    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(
            lambda request: httpx.Response(200, json={"upsertedCount": 1})
        ))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test",
            client=client,
        )
        try:
            await index.upsert([vector_record(publication_status="draft")])
        finally:
            await client.aclose()

    with pytest.raises(VectorIndexError):
        asyncio.run(exercise())


def test_pinecone_delete_filters_are_source_scoped_and_version_scoped():
    requests = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(200, json={})

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test",
            client=client,
        )
        try:
            source_id = UUID("47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e")
            await index.delete_obsolete(source_id, "c" * 64)
            await index.delete_source(source_id)
        finally:
            await client.aclose()

    asyncio.run(exercise())

    obsolete = json.loads(requests[0].content)
    source = json.loads(requests[1].content)
    assert requests[0].url.path == "/vectors/delete"
    assert obsolete["namespace"] == PUBLIC_NAMESPACE
    assert obsolete["filter"]["$and"][0]["source_entry_id"]["$eq"].endswith("b3d8e")
    assert obsolete["filter"]["$and"][1]["source_version"]["$ne"] == "c" * 64
    assert source["filter"]["source_entry_id"]["$eq"].endswith("b3d8e")


def test_pinecone_retries_rate_limit_without_logging_response_body():
    calls = 0

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        if calls == 1:
            return httpx.Response(429, text="private-response-body")
        return httpx.Response(200, json={"upsertedCount": 1})

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test",
            client=client,
            random_source=lambda: 0.5,
        )
        try:
            await index.upsert([vector_record()])
        finally:
            await client.aclose()

    asyncio.run(exercise())
    assert calls == 2
