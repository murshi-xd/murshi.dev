from __future__ import annotations

import asyncio

import httpx

from app.ingestion.providers.pinecone import PineconeVectorIndex


def test_pinecone_query_is_fixed_to_public_namespace_and_parses_metadata() -> None:
    captured: dict[str, object] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["url"] = str(request.url)
        captured["headers"] = dict(request.headers)
        captured["payload"] = __import__("json").loads(request.content)
        return httpx.Response(
            200,
            json={
                "matches": [
                    {
                        "id": "vector-1",
                        "score": 0.87,
                        "metadata": {
                            "source_entry_id": "b33b4b20-2e5f-41b0-b80f-62ea78c14f67",
                            "publication_status": "published",
                        },
                    }
                ]
            },
        )

    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test-key",
            client=client,
        )
        try:
            return await index.query([0.1, 0.2, 0.3], top_k=7)
        finally:
            await client.aclose()

    matches = asyncio.run(exercise())

    assert captured["url"] == "https://sample.svc.us-east-1.pinecone.io/query"
    assert captured["payload"] == {
        "vector": [0.1, 0.2, 0.3],
        "topK": 7,
        "namespace": "public",
        "includeMetadata": True,
        "includeValues": False,
    }
    assert "test-key" not in str(captured["payload"])
    assert len(matches) == 1
    assert matches[0].id == "vector-1"
    assert matches[0].score == 0.87
    assert matches[0].metadata["publication_status"] == "published"


def test_pinecone_query_rejects_invalid_query_vectors() -> None:
    async def exercise():
        client = httpx.AsyncClient(transport=httpx.MockTransport(lambda _: httpx.Response(200, json={"matches": []})))
        index = PineconeVectorIndex(
            index_host="sample.svc.us-east-1.pinecone.io",
            api_key="test-key",
            client=client,
        )
        try:
            try:
                await index.query([float("nan")], top_k=1)
            except Exception as error:
                return error
            raise AssertionError("invalid vector unexpectedly accepted")
        finally:
            await client.aclose()

    error = asyncio.run(exercise())
    assert "non-finite" in str(error)
