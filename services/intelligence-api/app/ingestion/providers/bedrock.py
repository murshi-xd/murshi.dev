from __future__ import annotations

import asyncio
import json
import math
from typing import Any, Sequence


TITAN_TEXT_EMBEDDINGS_V2 = "amazon.titan-embed-text-v2:0"
SUPPORTED_DIMENSIONS = {256, 512, 1024}
MAX_INPUT_CHARS = 50_000


class EmbeddingProviderError(RuntimeError):
    """Safe embedding adapter error; provider bodies and source text are never retained."""


class BedrockTitanV2Embedder:
    """Batched async adapter for Titan Text Embeddings V2 using the AWS default credential chain."""

    def __init__(
        self,
        *,
        region: str = "eu-west-2",
        dimensions: int = 1024,
        model_id: str = TITAN_TEXT_EMBEDDINGS_V2,
        max_concurrency: int = 4,
        client: Any | None = None,
    ) -> None:
        if model_id != TITAN_TEXT_EMBEDDINGS_V2:
            raise ValueError("Only the approved Titan Text Embeddings V2 model is enabled")
        if dimensions not in SUPPORTED_DIMENSIONS:
            raise ValueError("Titan Text Embeddings V2 dimensions must be 256, 512 or 1024")
        if not region or len(region) > 32:
            raise ValueError("AWS region is invalid")
        if not 1 <= max_concurrency <= 16:
            raise ValueError("Embedding concurrency must be between 1 and 16")

        self.model_id = model_id
        self.region = region
        self.dimensions = dimensions
        self.model_version = f"{model_id}:dimensions={dimensions}:normalize=true"
        self._semaphore = asyncio.Semaphore(max_concurrency)
        self._owns_client = client is None

        if client is None:
            import boto3
            from botocore.config import Config

            self._client = boto3.client(
                "bedrock-runtime",
                region_name=region,
                config=Config(
                    connect_timeout=5,
                    read_timeout=30,
                    max_pool_connections=max_concurrency + 2,
                    retries={"mode": "standard", "max_attempts": 5},
                ),
            )
        else:
            self._client = client

    async def embed_documents(self, texts: Sequence[str]) -> Sequence[Sequence[float]]:
        if len(texts) > 100:
            raise ValueError("Embedding batch cannot exceed 100 texts")
        for text in texts:
            if not isinstance(text, str) or not text.strip() or len(text) > MAX_INPUT_CHARS:
                raise ValueError("Embedding text is empty or exceeds the provider input limit")
        if not texts:
            return []

        async def embed_one(text: str) -> tuple[float, ...]:
            async with self._semaphore:
                return await asyncio.to_thread(self._embed_sync, text)

        return await asyncio.gather(*(embed_one(text) for text in texts))

    def _embed_sync(self, text: str) -> tuple[float, ...]:
        body = json.dumps(
            {
                "inputText": text,
                "dimensions": self.dimensions,
                "normalize": True,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        )
        try:
            response = self._client.invoke_model(
                modelId=self.model_id,
                body=body.encode("utf-8"),
                contentType="application/json",
                accept="application/json",
            )
            stream = response.get("body")
            if stream is None:
                raise ValueError("missing response body")
            payload = json.loads(stream.read())
            embedding = payload.get("embedding")
            if not isinstance(embedding, list) or len(embedding) != self.dimensions:
                raise ValueError("invalid embedding dimensions")
            values = tuple(float(value) for value in embedding)
            if not all(math.isfinite(value) for value in values):
                raise ValueError("embedding contains a non-finite value")
            return values
        except Exception:
            # Provider error text may include source snippets or request metadata.
            raise EmbeddingProviderError("Embedding provider request failed") from None

    async def close(self) -> None:
        if self._owns_client:
            await asyncio.to_thread(self._client.close)
