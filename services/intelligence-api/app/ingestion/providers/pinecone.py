from __future__ import annotations

import asyncio
import json
import math
import random
from typing import Any, Callable, Sequence
from urllib.parse import urlsplit
from uuid import UUID

import httpx

from app.ingestion.contracts import VectorMatch, VectorRecord


PINECONE_API_VERSION = "2026-10"
PUBLIC_NAMESPACE = "public"
MAX_BATCH_SIZE = 1_000
SAFE_BATCH_SIZE = 100
MAX_QUERY_TOP_K = 50
RETRYABLE_STATUSES = {408, 425, 429, 500, 502, 503, 504}


class VectorIndexError(RuntimeError):
    """Safe vector adapter error; HTTP bodies and credentials are never retained."""


def validate_index_host(value: str) -> str:
    raw = value.strip()
    parsed = urlsplit(raw if "://" in raw else f"https://{raw}")
    if (
        parsed.scheme != "https"
        or not parsed.hostname
        or not parsed.hostname.endswith(".pinecone.io")
        or parsed.username is not None
        or parsed.password is not None
        or parsed.port not in (None, 443)
        or parsed.path not in ("", "/")
        or parsed.query
        or parsed.fragment
    ):
        raise ValueError("PINECONE_INDEX_HOST must be the HTTPS host returned for a Pinecone index")
    return f"https://{parsed.hostname}"


class PineconeVectorIndex:
    """Minimal Pinecone REST adapter pinned to the 2026-10 data-plane API."""

    def __init__(
        self,
        *,
        index_host: str,
        api_key: str,
        client: httpx.AsyncClient | None = None,
        batch_size: int = SAFE_BATCH_SIZE,
        max_attempts: int = 4,
        random_source: Callable[[], float] = random.random,
    ) -> None:
        if not api_key.strip():
            raise ValueError("PINECONE_API_KEY is required")
        if not 1 <= batch_size <= MAX_BATCH_SIZE:
            raise ValueError("Pinecone batch size must be between 1 and 1000")
        if not 1 <= max_attempts <= 8:
            raise ValueError("Pinecone retry attempts must be between 1 and 8")

        self._base_url = validate_index_host(index_host)
        self._api_key = api_key.strip()
        self._batch_size = batch_size
        self._max_attempts = max_attempts
        self._random_source = random_source
        self._owns_client = client is None
        self._client = client or httpx.AsyncClient(
            timeout=httpx.Timeout(20.0, connect=5.0),
            follow_redirects=False,
            limits=httpx.Limits(max_connections=16, max_keepalive_connections=8),
        )

    async def upsert(self, records: Sequence[VectorRecord]) -> None:
        for start in range(0, len(records), self._batch_size):
            batch = records[start:start + self._batch_size]
            vectors = []
            for record in batch:
                if not record.id or len(record.id) > 512:
                    raise VectorIndexError("Vector identifier is invalid")
                if record.metadata.get("publication_status") != "published":
                    raise VectorIndexError("Only published content can enter the public vector namespace")
                if not record.metadata.get("source_entry_id") or not record.metadata.get("source_version"):
                    raise VectorIndexError("Vector provenance metadata is incomplete")
                if not record.metadata.get("text"):
                    raise VectorIndexError("Sanitised chunk text is required")
                if not record.values or not all(math.isfinite(value) for value in record.values):
                    raise VectorIndexError("Vector values are invalid")
                if len(json.dumps(record.metadata, ensure_ascii=False).encode("utf-8")) > 38_000:
                    raise VectorIndexError("Vector metadata exceeds the safe payload limit")
                vectors.append(
                    {
                        "id": record.id,
                        "values": list(record.values),
                        "metadata": record.metadata,
                    }
                )

            payload = {"vectors": vectors, "namespace": PUBLIC_NAMESPACE}
            response = await self._request("POST", "/vectors/upsert", payload)
            try:
                result = response.json()
                upserted_count = result.get("upsertedCount")
            except (ValueError, AttributeError):
                raise VectorIndexError("Pinecone returned an invalid upsert response") from None
            if upserted_count != len(batch):
                raise VectorIndexError("Pinecone upsert count did not match the submitted batch")

    async def query(
        self,
        vector: Sequence[float],
        *,
        top_k: int = 20,
    ) -> Sequence[VectorMatch]:
        if not vector or len(vector) > 4_096:
            raise VectorIndexError("Query vector dimensions are invalid")
        values = tuple(float(value) for value in vector)
        if not all(math.isfinite(value) for value in values):
            raise VectorIndexError("Query vector contains a non-finite value")
        if not 1 <= top_k <= MAX_QUERY_TOP_K:
            raise ValueError("Pinecone query top_k must be between 1 and 50")

        response = await self._request(
            "POST",
            "/query",
            {
                "vector": list(values),
                "topK": top_k,
                "namespace": PUBLIC_NAMESPACE,
                "includeMetadata": True,
                "includeValues": False,
            },
        )
        try:
            payload = response.json()
            matches = payload.get("matches")
        except (ValueError, AttributeError):
            raise VectorIndexError("Pinecone returned an invalid query response") from None
        if not isinstance(matches, list) or len(matches) > top_k:
            raise VectorIndexError("Pinecone query response violated the result contract")

        results: list[VectorMatch] = []
        for item in matches:
            if not isinstance(item, dict):
                raise VectorIndexError("Pinecone query result is malformed")
            vector_id = item.get("id")
            score = item.get("score")
            metadata = item.get("metadata")
            if (
                not isinstance(vector_id, str)
                or not vector_id
                or len(vector_id) > 512
                or isinstance(score, bool)
                or not isinstance(score, (int, float))
                or not math.isfinite(float(score))
                or not isinstance(metadata, dict)
            ):
                raise VectorIndexError("Pinecone query result is malformed")
            results.append(
                VectorMatch(
                    id=vector_id,
                    score=float(score),
                    metadata=metadata,
                )
            )
        return results

    async def delete_obsolete(self, source_entry_id: UUID, keep_source_version: str) -> None:
        await self._delete_by_filter(
            {
                "$and": [
                    {"source_entry_id": {"$eq": str(source_entry_id)}},
                    {"source_version": {"$ne": keep_source_version}},
                ]
            }
        )

    async def delete_source(self, source_entry_id: UUID) -> None:
        await self._delete_by_filter(
            {"source_entry_id": {"$eq": str(source_entry_id)}}
        )

    async def _delete_by_filter(self, filter_expression: dict[str, Any]) -> None:
        await self._request(
            "POST",
            "/vectors/delete",
            {
                "filter": filter_expression,
                "namespace": PUBLIC_NAMESPACE,
            },
        )

    async def _request(
        self,
        method: str,
        path: str,
        payload: dict[str, Any],
    ) -> httpx.Response:
        headers = {
            "Api-Key": self._api_key,
            "Content-Type": "application/json",
            "X-Pinecone-Api-Version": PINECONE_API_VERSION,
        }
        last_error: Exception | None = None
        for attempt in range(self._max_attempts):
            try:
                response = await self._client.request(
                    method,
                    f"{self._base_url}{path}",
                    headers=headers,
                    json=payload,
                )
                if response.status_code in RETRYABLE_STATUSES:
                    if attempt + 1 == self._max_attempts:
                        raise VectorIndexError("Pinecone temporarily rejected the request")
                    await asyncio.sleep(self._retry_delay(attempt))
                    continue
                if not response.is_success:
                    raise VectorIndexError(f"Pinecone request failed with status {response.status_code}")
                return response
            except asyncio.CancelledError:
                raise
            except VectorIndexError:
                raise
            except httpx.TransportError as error:
                last_error = error
                if attempt + 1 == self._max_attempts:
                    break
                await asyncio.sleep(self._retry_delay(attempt))

        del last_error
        raise VectorIndexError("Pinecone request failed after bounded retries") from None

    def _retry_delay(self, attempt: int) -> float:
        sample = min(1.0, max(0.0, self._random_source()))
        base = min(8.0, 0.5 * (2 ** attempt))
        return base * (0.8 + (sample * 0.4))

    async def close(self) -> None:
        if self._owns_client:
            await self._client.aclose()
