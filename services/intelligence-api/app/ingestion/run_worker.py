from __future__ import annotations

import asyncio
import logging
import os
import signal
from contextlib import AsyncExitStack
from typing import Callable

from app.ingestion.consumer import IndexQueueConsumer
from app.ingestion.providers.bedrock import (
    SUPPORTED_DIMENSIONS,
    TITAN_TEXT_EMBEDDINGS_V2,
    BedrockTitanV2Embedder,
)
from app.ingestion.providers.pinecone import PineconeVectorIndex
from app.ingestion.repository import PostgresIndexRepository
from app.ingestion.source import SupabasePublicContentSource
from app.ingestion.worker import IngestionWorker
from app.privacy.pipeline import PrivacyPipeline


logger = logging.getLogger("murshi.ingestion.runtime")


def _required_env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(f"Missing required worker environment variable: {name}")
    return value


def _integer_env(name: str, default: int, *, minimum: int, maximum: int) -> int:
    raw = os.getenv(name, str(default)).strip()
    try:
        value = int(raw)
    except ValueError:
        raise RuntimeError(f"{name} must be an integer") from None
    if not minimum <= value <= maximum:
        raise RuntimeError(f"{name} must be between {minimum} and {maximum}")
    return value


async def run_worker() -> None:
    database_url = _required_env("INDEXER_DATABASE_URL")
    supabase_url = _required_env("SUPABASE_PROJECT_URL")
    supabase_key = _required_env("SUPABASE_PUBLISHABLE_KEY")
    pinecone_host = _required_env("PINECONE_INDEX_HOST")
    pinecone_key = _required_env("PINECONE_API_KEY")

    aws_region = os.getenv("AWS_REGION", "eu-west-2").strip()
    model_id = os.getenv("BEDROCK_EMBEDDING_MODEL_ID", TITAN_TEXT_EMBEDDINGS_V2).strip()
    dimensions = _integer_env(
        "BEDROCK_EMBEDDING_DIMENSIONS",
        1024,
        minimum=256,
        maximum=1024,
    )
    if dimensions not in SUPPORTED_DIMENSIONS:
        raise RuntimeError("BEDROCK_EMBEDDING_DIMENSIONS must be 256, 512 or 1024")
    if model_id != TITAN_TEXT_EMBEDDINGS_V2:
        raise RuntimeError("BEDROCK_EMBEDDING_MODEL_ID is not on the approved model allowlist")

    concurrency = _integer_env("INDEXER_CONCURRENCY", 2, minimum=1, maximum=8)
    poll_interval = float(os.getenv("INDEXER_POLL_INTERVAL_SECONDS", "2"))
    if not 0.1 <= poll_interval <= 60:
        raise RuntimeError("INDEXER_POLL_INTERVAL_SECONDS must be between 0.1 and 60")
    job_lease_seconds = _integer_env(
        "INDEXER_JOB_LEASE_SECONDS", 300, minimum=60, maximum=1800
    )
    max_attempts = _integer_env("INDEXER_MAX_ATTEMPTS", 8, minimum=1, maximum=20)

    privacy = PrivacyPipeline.create_default()
    stop_event = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_event.set)
        except NotImplementedError:
            # The production container target is Linux; tests may use other event loops.
            pass

    async with AsyncExitStack() as stack:
        repository = await PostgresIndexRepository.connect(database_url, min_size=1, max_size=concurrency + 1)
        stack.push_async_callback(repository.close)

        source = SupabasePublicContentSource(supabase_url, supabase_key)
        stack.push_async_callback(source.close)

        embedder = BedrockTitanV2Embedder(
            region=aws_region,
            dimensions=dimensions,
            model_id=model_id,
            max_concurrency=concurrency * 2,
        )
        stack.push_async_callback(embedder.close)

        vector_index = PineconeVectorIndex(
            index_host=pinecone_host,
            api_key=pinecone_key,
        )
        stack.push_async_callback(vector_index.close)

        worker = IngestionWorker(
            source=source,
            privacy=privacy,
            embedder=embedder,
            vector_index=vector_index,
            state_repository=repository,
            expected_dimensions=dimensions,
        )
        consumer = IndexQueueConsumer(
            outbox=repository,
            processor=worker,
            concurrency=concurrency,
            job_lease_seconds=job_lease_seconds,
            poll_interval_seconds=poll_interval,
            max_attempts=max_attempts,
        )

        logger.info(
            "index_worker_started concurrency=%s region=%s model=%s dimensions=%s namespace=public",
            concurrency,
            aws_region,
            model_id,
            dimensions,
        )
        await consumer.run(stop_event)
        logger.info("index_worker_stopping")


def main() -> None:
    logging.basicConfig(
        level=os.getenv("LOG_LEVEL", "INFO").upper(),
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
    try:
        asyncio.run(run_worker())
    except KeyboardInterrupt:
        return


if __name__ == "__main__":
    main()
