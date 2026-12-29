from __future__ import annotations

import ssl
from typing import Any
from uuid import UUID

import asyncpg

from app.ingestion.contracts import IndexState
from app.ingestion.repository import parse_database_url


RETRIEVER_DATABASE_ROLE = "murshi_ai_retriever"


class PostgresIndexStateReader:
    """Read-only connection role. It cannot claim jobs or mutate index state."""

    def __init__(self, pool: Any) -> None:
        self._pool = pool

    @classmethod
    async def connect(
        cls,
        database_url: str,
        *,
        min_size: int = 1,
        max_size: int = 4,
        command_timeout_seconds: float = 8.0,
        connect_timeout_seconds: float = 5.0,
    ) -> "PostgresIndexStateReader":
        if min_size < 1 or max_size < min_size or max_size > 12:
            raise ValueError("Retrieval database pool size must be between 1 and 12")

        settings = parse_database_url(database_url)

        async def initialise(connection: asyncpg.Connection) -> None:
            await connection.execute(f"SET ROLE {RETRIEVER_DATABASE_ROLE}")
            await connection.execute("SET default_transaction_read_only = on")
            await connection.execute("SET statement_timeout = '8s'")
            await connection.execute("SET lock_timeout = '2s'")
            current_role = await connection.fetchval("SELECT current_user")
            if current_role != RETRIEVER_DATABASE_ROLE:
                raise RuntimeError("Database connection did not assume the read-only retrieval role")

        pool = await asyncpg.create_pool(
            host=settings.host,
            port=settings.port,
            user=settings.user,
            password=settings.password,
            database=settings.database,
            ssl=ssl.create_default_context(),
            min_size=min_size,
            max_size=max_size,
            timeout=connect_timeout_seconds,
            command_timeout=command_timeout_seconds,
            max_inactive_connection_lifetime=300,
            server_settings={
                "application_name": "murshi-intelligence-retriever",
                "idle_in_transaction_session_timeout": "8000",
            },
            setup=initialise,
        )
        return cls(pool)

    async def get(self, source_entry_id: UUID) -> IndexState | None:
        async with self._pool.acquire() as connection:
            row = await connection.fetchrow(
                """
                select source_entry_id, source_version, status, updated_at
                from private.ai_index_state
                where source_entry_id = $1
                """,
                source_entry_id,
            )
        if row is None:
            return None
        return IndexState(
            source_entry_id=row["source_entry_id"],
            source_version=row["source_version"],
            status=row["status"],
            vector_ids=(),
            updated_at=row["updated_at"],
        )

    async def close(self) -> None:
        await self._pool.close()
