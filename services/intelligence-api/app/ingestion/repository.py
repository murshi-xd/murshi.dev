from __future__ import annotations

import ssl
from dataclasses import dataclass
from typing import Any
from urllib.parse import parse_qs, unquote, urlsplit
from uuid import UUID

import asyncpg

from app.ingestion.contracts import ClaimedIndexJob, IndexOperation, IndexState


WORKER_DATABASE_ROLE = "murshi_ai_indexer"


class IndexLeaseLostError(RuntimeError):
    """The current source lease no longer belongs to this worker."""


@dataclass(frozen=True, slots=True)
class DatabaseConnectionSettings:
    host: str
    port: int
    user: str
    password: str
    database: str


def parse_database_url(value: str) -> DatabaseConnectionSettings:
    """Parse a Supabase Postgres URL without forwarding libpq query options to asyncpg."""
    parsed = urlsplit(value.strip())
    if (
        parsed.scheme not in {"postgres", "postgresql"}
        or not parsed.hostname
        or not parsed.username
        or parsed.password is None
        or parsed.path in {"", "/"}
        or parsed.fragment
    ):
        raise ValueError("INDEXER_DATABASE_URL must be a complete PostgreSQL URL")

    query = parse_qs(parsed.query, strict_parsing=True) if parsed.query else {}
    unknown = set(query) - {"sslmode"}
    if unknown:
        raise ValueError("INDEXER_DATABASE_URL contains unsupported query options")
    ssl_modes = query.get("sslmode", ["require"])
    if len(ssl_modes) != 1 or ssl_modes[0].lower() not in {"require", "verify-ca", "verify-full"}:
        raise ValueError("INDEXER_DATABASE_URL must require TLS")

    try:
        port = parsed.port or 5432
    except ValueError as exc:
        raise ValueError("INDEXER_DATABASE_URL contains an invalid port") from exc

    database = unquote(parsed.path.lstrip("/"))
    if not database or "/" in database:
        raise ValueError("INDEXER_DATABASE_URL must identify one database")

    return DatabaseConnectionSettings(
        host=parsed.hostname,
        port=port,
        user=unquote(parsed.username),
        password=unquote(parsed.password),
        database=database,
    )


class PostgresIndexRepository:
    """Postgres-backed outbox and index state using a restricted database role."""

    def __init__(self, pool: Any) -> None:
        self._pool = pool

    @classmethod
    async def connect(
        cls,
        database_url: str,
        *,
        min_size: int = 1,
        max_size: int = 4,
        command_timeout_seconds: float = 15.0,
        connect_timeout_seconds: float = 5.0,
    ) -> "PostgresIndexRepository":
        if min_size < 1 or max_size < min_size or max_size > 20:
            raise ValueError("Database pool size must be between 1 and 20")

        settings = parse_database_url(database_url)

        async def initialise(connection: asyncpg.Connection) -> None:
            # The login credential is expected to be a member of this NOLOGIN role.
            # SET ROLE ensures application queries execute with the restricted ACL.
            await connection.execute(f"SET ROLE {WORKER_DATABASE_ROLE}")
            await connection.execute("SET statement_timeout = '15s'")
            await connection.execute("SET lock_timeout = '3s'")
            current_role = await connection.fetchval("SELECT current_user")
            if current_role != WORKER_DATABASE_ROLE:
                raise RuntimeError("Database connection did not assume the indexer role")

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
                "application_name": "murshi-intelligence-indexer",
                "idle_in_transaction_session_timeout": "10000",
            },
            setup=initialise,
        )
        return cls(pool)

    async def close(self) -> None:
        await self._pool.close()

    async def claim(
        self,
        *,
        limit: int,
        lease_seconds: int,
    ) -> list[ClaimedIndexJob]:
        async with self._pool.acquire() as connection:
            rows = await connection.fetch(
                "select * from private.claim_ai_index_jobs($1, $2)",
                max(1, min(limit, 50)),
                max(30, min(lease_seconds, 3600)),
            )
        return [
            ClaimedIndexJob(
                event_id=row["id"],
                source_entry_id=row["source_entry_id"],
                operation=IndexOperation(row["operation"]),
                attempt_count=row["attempt_count"],
                claim_token=row["claim_token"],
            )
            for row in rows
        ]

    async def renew_job(
        self,
        event_id: UUID,
        claim_token: UUID,
        lease_seconds: int,
    ) -> bool:
        async with self._pool.acquire() as connection:
            return bool(
                await connection.fetchval(
                    "select private.renew_ai_index_job_lease($1, $2, $3)",
                    event_id,
                    claim_token,
                    max(30, min(lease_seconds, 3600)),
                )
            )

    async def complete(
        self, event_id: UUID, claim_token: UUID, lease_seconds: int
    ) -> bool:
        async with self._pool.acquire() as connection:
            return bool(
                await connection.fetchval(
                    "select private.complete_ai_index_job($1, $2, $3)",
                    event_id,
                    claim_token,
                    max(30, min(lease_seconds, 3600)),
                )
            )

    async def retry(
        self,
        event_id: UUID,
        claim_token: UUID,
        *,
        error_code: str,
        delay_seconds: int,
        max_attempts: int,
        lease_seconds: int,
    ) -> str | None:
        async with self._pool.acquire() as connection:
            result = await connection.fetchval(
                "select private.retry_ai_index_job($1, $2, $3, $4, $5, $6)",
                event_id,
                claim_token,
                error_code,
                max(1, min(delay_seconds, 3600)),
                max(1, min(max_attempts, 20)),
                max(30, min(lease_seconds, 3600)),
            )
        return str(result) if result is not None else None

    async def acquire_lease(
        self,
        source_entry_id: UUID,
        lease_token: UUID,
        lease_seconds: int,
    ) -> bool:
        async with self._pool.acquire() as connection:
            return bool(
                await connection.fetchval(
                    "select private.acquire_ai_index_lease($1, $2, $3)",
                    source_entry_id,
                    lease_token,
                    max(60, min(lease_seconds, 1800)),
                )
            )

    async def renew_lease(
        self,
        source_entry_id: UUID,
        lease_token: UUID,
        lease_seconds: int,
    ) -> bool:
        async with self._pool.acquire() as connection:
            return bool(
                await connection.fetchval(
                    "select private.renew_ai_index_lease($1, $2, $3)",
                    source_entry_id,
                    lease_token,
                    max(60, min(lease_seconds, 1800)),
                )
            )

    async def release_lease(self, source_entry_id: UUID, lease_token: UUID) -> None:
        async with self._pool.acquire() as connection:
            await connection.fetchval(
                "select private.release_ai_index_lease($1, $2)",
                source_entry_id,
                lease_token,
            )

    async def get(self, source_entry_id: UUID) -> IndexState | None:
        async with self._pool.acquire() as connection:
            row = await connection.fetchrow(
                """
                select source_entry_id, source_version, status, vector_ids, updated_at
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
            vector_ids=tuple(row["vector_ids"] or ()),
            updated_at=row["updated_at"],
        )

    async def save(self, state: IndexState, lease_token: UUID) -> None:
        async with self._pool.acquire() as connection:
            saved = await connection.fetchval(
                """
                select private.save_ai_index_state($1, $2, $3, $4, $5)
                """,
                state.source_entry_id,
                lease_token,
                state.source_version,
                state.status,
                list(state.vector_ids),
            )
        if not saved:
            raise IndexLeaseLostError("Source lease was lost before index state could be saved")
