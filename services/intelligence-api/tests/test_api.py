from __future__ import annotations

import asyncio
import json
import secrets
import time
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.middleware import MaxRequestBodySizeMiddleware
from app.privacy.types import PrivacyDecision, SanitizedChatRequest
from app.schemas import RetrievalResponse
from app.security import create_signature


class MemoryNonceStore:
    def __init__(self) -> None:
        self._seen: set[tuple[str, str]] = set()

    async def claim(self, key_id: str, nonce: str, ttl_seconds: int) -> bool:
        del ttl_seconds
        identity = (key_id, nonce)
        if identity in self._seen:
            return False
        self._seen.add(identity)
        return True

    async def ping(self) -> bool:
        return True

    async def close(self) -> None:
        return None


@pytest.fixture
def test_settings() -> Settings:
    return Settings(
        environment="test",
        service_name="murshi-intelligence-api-test",
        internal_auth_keys={"test-key": b"t" * 48},
        redis_url="redis://unused-in-tests",
        clock_skew_seconds=60,
        nonce_ttl_seconds=180,
        max_request_bytes=65_536,
    )


@pytest.fixture
def nonce_store() -> MemoryNonceStore:
    return MemoryNonceStore()


@pytest.fixture
def client(
    test_settings: Settings,
    nonce_store: MemoryNonceStore,
) -> Generator[TestClient, None, None]:
    test_app = create_app(settings=test_settings, nonce_store=nonce_store)
    with TestClient(test_app) as test_client:
        yield test_client


def valid_payload() -> dict[str, object]:
    return {
        "conversation_id": "conversation-test-0001",
        "page_path": "/projects/saha",
        "mode": "recruiter",
        "message": "How was the retrieval pipeline designed?",
        "history": [],
    }


def signed_headers(
    payload_bytes: bytes,
    *,
    timestamp: str | None = None,
    nonce: str | None = None,
    path: str = "/v1/chat",
) -> dict[str, str]:
    issued_at = timestamp or str(int(time.time()))
    request_nonce = nonce or secrets.token_urlsafe(24)
    signature = create_signature(
        b"t" * 48,
        timestamp=issued_at,
        nonce=request_nonce,
        method="POST",
        path_and_query=path,
        body=payload_bytes,
    )
    return {
        "Content-Type": "application/json",
        "X-Service-Key-Id": "test-key",
        "X-Service-Timestamp": issued_at,
        "X-Service-Nonce": request_nonce,
        "X-Service-Signature": signature,
    }


def send_signed(
    client: TestClient,
    payload: dict[str, object],
    *,
    timestamp: str | None = None,
    nonce: str | None = None,
):
    body = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return client.post(
        "/v1/chat",
        content=body,
        headers=signed_headers(body, timestamp=timestamp, nonce=nonce),
    )


def test_liveness_is_available_without_external_dependencies() -> None:
    app = create_app(
        settings=Settings(
            environment="test",
            service_name="test",
            internal_auth_keys={},
            redis_url=None,
            auth_configuration_valid=False,
        ),
    )
    with TestClient(app) as client:
        response = client.get("/health/live")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_readiness_requires_configured_auth_and_nonce_store(
    test_settings: Settings,
    nonce_store: MemoryNonceStore,
) -> None:
    with TestClient(create_app(test_settings, nonce_store)) as client:
        ready = client.get("/health/ready")

    assert ready.status_code == 200
    assert ready.json() == {"status": "ok"}


def test_readiness_fails_closed_without_nonce_store(test_settings: Settings) -> None:
    with TestClient(create_app(test_settings)) as client:
        response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.json() == {"status": "not_ready"}


def test_internal_route_rejects_missing_authentication(client: TestClient) -> None:
    response = client.post("/v1/chat", json=valid_payload())

    assert response.status_code == 401
    assert response.json()["detail"] == "UNAUTHENTICATED"


def test_valid_signature_reaches_disabled_pipeline_without_echoing_input(
    client: TestClient,
) -> None:
    payload = valid_payload()
    response = send_signed(client, payload)

    assert response.status_code == 503
    assert response.json()["code"] == "CHAT_PIPELINE_NOT_CONFIGURED"
    assert payload["message"] not in response.text


def test_signature_is_bound_to_the_exact_request_body(client: TestClient) -> None:
    signed_body = json.dumps(valid_payload(), separators=(",", ":")).encode("utf-8")
    changed_payload = valid_payload()
    changed_payload["message"] = "Tampered message"
    changed_body = json.dumps(changed_payload, separators=(",", ":")).encode("utf-8")

    response = client.post(
        "/v1/chat",
        content=changed_body,
        headers=signed_headers(signed_body),
    )

    assert response.status_code == 401


def test_replayed_nonce_is_rejected(client: TestClient) -> None:
    payload = valid_payload()
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    nonce = secrets.token_urlsafe(24)
    headers = signed_headers(body, nonce=nonce)

    first = client.post("/v1/chat", content=body, headers=headers)
    second = client.post("/v1/chat", content=body, headers=headers)

    assert first.status_code == 503
    assert second.status_code == 401


def test_expired_signature_is_rejected(client: TestClient) -> None:
    payload = valid_payload()
    old_timestamp = str(int(time.time()) - 600)

    response = send_signed(client, payload, timestamp=old_timestamp)

    assert response.status_code == 401


def test_unknown_key_id_is_rejected(client: TestClient) -> None:
    payload = valid_payload()
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    headers = signed_headers(body)
    headers["X-Service-Key-Id"] = "unknown-key"

    response = client.post("/v1/chat", content=body, headers=headers)

    assert response.status_code == 401


def test_extra_request_fields_are_rejected(client: TestClient) -> None:
    payload = valid_payload()
    payload["index_name"] = "attacker-selected-index"

    response = send_signed(client, payload)

    assert response.status_code == 422


def test_unsafe_page_path_is_rejected_by_contract(client: TestClient) -> None:
    payload = valid_payload()
    payload["page_path"] = "//example.com/steal"

    response = send_signed(client, payload)

    assert response.status_code == 422


def test_declared_oversized_request_is_rejected_before_body_parsing(
    client: TestClient,
) -> None:
    response = client.post(
        "/v1/chat",
        content=b"x" * 70_000,
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 413


def test_chunked_oversized_request_cannot_bypass_body_limit() -> None:
    async def exercise_middleware() -> list[dict[str, object]]:
        messages = iter(
            (
                {"type": "http.request", "body": b"x" * 40_000, "more_body": True},
                {"type": "http.request", "body": b"x" * 40_000, "more_body": True},
            )
        )
        sent: list[dict[str, object]] = []

        async def receive() -> dict[str, object]:
            return next(messages)

        async def inner_app(scope, receive_channel, send_channel) -> None:
            await receive_channel()
            await receive_channel()

        async def send(message: dict[str, object]) -> None:
            sent.append(message)

        middleware = MaxRequestBodySizeMiddleware(inner_app, max_body_size=65_536)
        scope = {
            "type": "http",
            "method": "POST",
            "path": "/v1/chat",
            "headers": [(b"transfer-encoding", b"chunked")],
        }
        await middleware(scope, receive, send)
        return sent

    messages = asyncio.run(exercise_middleware())

    assert messages[0]["type"] == "http.response.start"
    assert messages[0]["status"] == 413


def test_chat_endpoint_sanitises_pii_before_returning_disabled_status(
    client: TestClient,
) -> None:
    payload = valid_payload()
    raw_email = "visitor.private@example.com"
    payload["message"] = f"Please remember my email {raw_email}."

    response = send_signed(client, payload)

    assert response.status_code == 503
    assert response.json()["code"] == "CHAT_PIPELINE_NOT_CONFIGURED"
    assert raw_email not in response.text


def test_chat_endpoint_blocks_credentials_before_chat_pipeline(
    client: TestClient,
) -> None:
    fake_token = "ghp_" + ("Z" * 36)
    payload = valid_payload()
    payload["message"] = f"My test API token is {fake_token}."

    response = send_signed(client, payload)

    assert response.status_code == 422
    assert response.json()["code"] == "HIGH_RISK_SECRET_DETECTED"
    assert fake_token not in response.text


def test_validation_errors_do_not_echo_raw_personal_data(client: TestClient) -> None:
    payload = valid_payload()
    raw_email = "validation.private@example.com"
    payload["message"] = f"{raw_email} " + ("x" * 4_100)

    response = send_signed(client, payload)

    assert response.status_code == 422
    assert response.json()["code"] == "INVALID_REQUEST"
    assert raw_email not in response.text


class StubPrivacyPipeline:
    def __init__(self, *, allowed: bool = True) -> None:
        self.allowed = allowed

    def sanitize_chat_request(self, request, *, trace_id: str):
        if not self.allowed:
            return PrivacyDecision(False, None, "HIGH_RISK_SECRET_DETECTED")
        return PrivacyDecision(
            True,
            SanitizedChatRequest(
                conversation_id=None,
                page_path="/",
                mode="general",
                message="redacted query [EMAIL_ADDRESS]",
                history=(),
                policy_version="privacy-v1.0.0",
                entity_counts=(("EMAIL_ADDRESS", 1),),
            ),
            None,
        )


class StubRetrievalService:
    def __init__(self) -> None:
        self.query: str | None = None

    async def retrieve(self, request, *, top_k: int, trace_id: str):
        self.query = request.message
        return RetrievalResponse(
            decision="no_answer",
            no_answer_reason="no_candidates",
            evidence=[],
            trace={
                "trace_id": trace_id,
                "index_alias": "murshi-public-content",
                "namespace": "public",
                "retrieval_strategy": "dense-recall+bm25-rerank+rrf-v1",
                "embedding_model_version": "test-embedding-v1",
                "privacy_policy_version": "privacy-v1.0.0",
                "dense_candidate_count": 0,
                "relevant_candidate_count": 0,
                "stale_rejected_count": 0,
                "evidence_count": 0,
                "min_vector_score": 0.35,
            },
        )


def test_retrieval_endpoint_only_passes_sanitised_query_to_service(
    test_settings: Settings,
    nonce_store: MemoryNonceStore,
) -> None:
    retrieval = StubRetrievalService()
    app = create_app(
        settings=test_settings,
        nonce_store=nonce_store,
        privacy_pipeline=StubPrivacyPipeline(),
        retrieval_service=retrieval,
    )
    payload = {
        "query": "Can you explain my email visitor.private@example.com?",
        "top_k": 4,
    }
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")

    with TestClient(app) as client:
        response = client.post(
            "/v1/retrieve",
            content=body,
            headers=signed_headers(body, path="/v1/retrieve"),
        )

    assert response.status_code == 200
    assert retrieval.query == "redacted query [EMAIL_ADDRESS]"
    assert "visitor.private@example.com" not in response.text


def test_retrieval_endpoint_blocks_query_when_privacy_pipeline_blocks_it(
    test_settings: Settings,
    nonce_store: MemoryNonceStore,
) -> None:
    retrieval = StubRetrievalService()
    app = create_app(
        settings=test_settings,
        nonce_store=nonce_store,
        privacy_pipeline=StubPrivacyPipeline(allowed=False),
        retrieval_service=retrieval,
    )
    payload = {"query": "A query containing a credential", "top_k": 4}
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")

    with TestClient(app) as client:
        response = client.post(
            "/v1/retrieve",
            content=body,
            headers=signed_headers(body, path="/v1/retrieve"),
        )

    assert response.status_code == 422
    assert response.json()["code"] == "HIGH_RISK_SECRET_DETECTED"
    assert retrieval.query is None


def test_retrieval_endpoint_requires_internal_authentication(
    client: TestClient,
) -> None:
    response = client.post(
        "/v1/retrieve",
        json={"query": "How does the public index work?"},
    )

    assert response.status_code == 401
