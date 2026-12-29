from __future__ import annotations

import os
from contextlib import AsyncExitStack
from dataclasses import dataclass

from app.ingestion.providers.bedrock import (
    SUPPORTED_DIMENSIONS,
    TITAN_TEXT_EMBEDDINGS_V2,
    BedrockTitanV2Embedder,
)
from app.ingestion.providers.pinecone import PineconeVectorIndex
from app.ingestion.source import SupabasePublicContentSource
from app.privacy.pipeline import PrivacyPipeline
from app.retrieval.service import RetrievalService
from app.retrieval.state_repository import PostgresIndexStateReader


@dataclass(slots=True)
class RetrievalRuntime:
    service: RetrievalService
    _stack: AsyncExitStack

    async def close(self) -> None:
        await self._stack.aclose()


async def build_retrieval_runtime(
    privacy: PrivacyPipeline,
) -> RetrievalRuntime | None:
    required = (
        "RETRIEVAL_DATABASE_URL",
        "SUPABASE_PROJECT_URL",
        "SUPABASE_PUBLISHABLE_KEY",
        "PINECONE_INDEX_HOST",
        "PINECONE_API_KEY",
    )
    missing = [name for name in required if not os.getenv(name, "").strip()]
    if missing:
        return None

    region = os.getenv("AWS_REGION", "eu-west-2").strip()
    model_id = os.getenv("BEDROCK_EMBEDDING_MODEL_ID", TITAN_TEXT_EMBEDDINGS_V2).strip()
    try:
        dimensions = int(os.getenv("BEDROCK_EMBEDDING_DIMENSIONS", "1024"))
        min_score = float(os.getenv("RETRIEVAL_MIN_VECTOR_SCORE", "0.35"))
    except ValueError:
        raise RuntimeError("Retrieval model dimensions or relevance threshold is invalid") from None
    if model_id != TITAN_TEXT_EMBEDDINGS_V2:
        raise RuntimeError("Retrieval embedding model is not on the approved allowlist")
    if dimensions not in SUPPORTED_DIMENSIONS:
        raise RuntimeError("Retrieval embedding dimensions must be 256, 512 or 1024")
    if not -1 <= min_score <= 1:
        raise RuntimeError("RETRIEVAL_MIN_VECTOR_SCORE must be between -1 and 1")

    stack = AsyncExitStack()
    try:
        states = await PostgresIndexStateReader.connect(
            os.environ["RETRIEVAL_DATABASE_URL"],
            min_size=1,
            max_size=4,
        )
        stack.push_async_callback(states.close)

        source = SupabasePublicContentSource(
            os.environ["SUPABASE_PROJECT_URL"],
            os.environ["SUPABASE_PUBLISHABLE_KEY"],
        )
        stack.push_async_callback(source.close)

        embedder = BedrockTitanV2Embedder(
            region=region,
            dimensions=dimensions,
            model_id=model_id,
            max_concurrency=4,
        )
        stack.push_async_callback(embedder.close)

        vector_index = PineconeVectorIndex(
            index_host=os.environ["PINECONE_INDEX_HOST"],
            api_key=os.environ["PINECONE_API_KEY"],
        )
        stack.push_async_callback(vector_index.close)

        service = RetrievalService(
            source=source,
            states=states,
            privacy=privacy,
            embedder=embedder,
            vector_index=vector_index,
            min_vector_score=min_score,
        )
        return RetrievalRuntime(service=service, _stack=stack)
    except Exception:
        await stack.aclose()
        raise
