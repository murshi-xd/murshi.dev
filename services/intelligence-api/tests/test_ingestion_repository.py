from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from uuid import UUID

import pytest

from app.ingestion.contracts import IndexOperation
from app.ingestion.repository import (
    IndexLeaseLostError,
    PostgresIndexRepository,
    parse_database_url,
)


EVENT_ID = UUID("b2d7c7d0-7395-4a5c-a271-b91b51e53c0c")
SOURCE_ID = UUID("47d3c6aa-98ac-4a2f-bbc1-4c0f0b2b3d8e")
CLAIM_TOKEN = UUID("6d7ef1b0-0ea7-41ef-83d1-a1c0f4de4a00")


class FakeConnection:
    def __init__(self) -> None:
        self.fetch_calls = []
        self.fetchrow_calls = []
        self.fetchval_calls = []
        self.claim_result = [
            {
                "id": EVENT_ID,
                "source_entry_id": SOURCE_ID,
                "operation": "upsert",
                "attempt_count": 2,
                "claim_token": CLAIM_TOKEN,
            }
        ]
        self.state_result = {
            "source_entry_id": SOURCE_ID,
            "source_version": "b" * 64,
            "status": "indexed",
            "vector_ids": ["vector-1", "vector-2"],
            "updated_at": datetime(2026, 12, 29, tzinfo=timezone.utc),
        }
        self.fetchval_result = True

    async def fetch(self, query, *args):
        self.fetch_calls.append((query, args))
        return self.claim_result

    async def fetchrow(self, query, *args):
        self.fetchrow_calls.append((query, args))
        return self.state_result

    async def fetchval(self, query, *args):
        self.fetchval_calls.append((query, args))
        return self.fetchval_result


class FakeAcquire:
    def __init__(self, connection):
        self.connection = connection

    async def __aenter__(self):
        return self.connection

    async def __aexit__(self, exc_type, exc, traceback):
        return False


class FakePool:
    def __init__(self, connection):
        self.connection = connection

    def acquire(self):
        return FakeAcquire(self.connection)

    async def close(self):
        return None


def test_database_url_requires_tls_and_decodes_credentials():
    settings = parse_database_url(
        "postgresql://indexer:p%40ss%3Aword@db.example.supabase.co:5432/postgres?sslmode=require"
    )

    assert settings.user == "indexer"
    assert settings.password == "p@ss:word"
    assert settings.host == "db.example.supabase.co"
    assert settings.port == 5432
    assert settings.database == "postgres"


@pytest.mark.parametrize(
    "value",
    [
        "postgresql://user:password@db.example.supabase.co/postgres?sslmode=disable",
        "postgresql://user:password@db.example.supabase.co/postgres?sslmode=allow",
        "http://user:password@db.example.supabase.co/postgres",
        "postgresql://user@db.example.supabase.co/postgres",
        "postgresql://user:password@db.example.supabase.co/",
    ],
)
def test_database_url_rejects_insecure_or_incomplete_values(value):
    with pytest.raises(ValueError):
        parse_database_url(value)


def test_claim_maps_only_pointer_metadata_from_outbox_rows():
    async def exercise():
        connection = FakeConnection()
        repository = PostgresIndexRepository(FakePool(connection))
        jobs = await repository.claim(limit=100, lease_seconds=9_000)
        return connection, jobs

    connection, jobs = asyncio.run(exercise())

    assert len(jobs) == 1
    assert jobs[0].event_id == EVENT_ID
    assert jobs[0].source_entry_id == SOURCE_ID
    assert jobs[0].operation is IndexOperation.UPSERT
    assert jobs[0].attempt_count == 2
    assert jobs[0].claim_token == CLAIM_TOKEN
    query, args = connection.fetch_calls[0]
    assert "private.claim_ai_index_jobs" in query
    assert args == (50, 3600)
    assert "content" not in repr(jobs[0])


def test_index_state_repository_reads_typed_state():
    async def exercise():
        connection = FakeConnection()
        repository = PostgresIndexRepository(FakePool(connection))
        return await repository.get(SOURCE_ID)

    state = asyncio.run(exercise())

    assert state is not None
    assert state.source_entry_id == SOURCE_ID
    assert state.source_version == "b" * 64
    assert state.vector_ids == ("vector-1", "vector-2")
    assert state.status == "indexed"


def test_index_state_save_rejects_expired_or_stale_lease():
    async def exercise():
        connection = FakeConnection()
        connection.fetchval_result = False
        repository = PostgresIndexRepository(FakePool(connection))
        state = await repository.get(SOURCE_ID)
        assert state is not None
        await repository.save(state, CLAIM_TOKEN)

    with pytest.raises(IndexLeaseLostError):
        asyncio.run(exercise())


def test_complete_and_retry_pass_the_claim_lease_duration():
    async def exercise():
        connection = FakeConnection()
        repository = PostgresIndexRepository(FakePool(connection))
        await repository.complete(EVENT_ID, CLAIM_TOKEN, 90)
        await repository.retry(
            EVENT_ID,
            CLAIM_TOKEN,
            error_code="CMS_READ_FAILED",
            delay_seconds=30,
            max_attempts=8,
            lease_seconds=90,
        )
        return connection.fetchval_calls

    calls = asyncio.run(exercise())

    assert "private.complete_ai_index_job($1, $2, $3)" in calls[0][0]
    assert calls[0][1] == (EVENT_ID, CLAIM_TOKEN, 90)
    assert "private.retry_ai_index_job($1, $2, $3, $4, $5, $6)" in calls[1][0]
    assert calls[1][1] == (EVENT_ID, CLAIM_TOKEN, "CMS_READ_FAILED", 30, 8, 90)
