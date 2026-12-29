from __future__ import annotations

import hashlib
import hmac
import re
import time
from dataclasses import dataclass
from typing import Protocol
from urllib.parse import urlsplit

from fastapi import Header, HTTPException, Request

from app.config import Settings

_KEY_ID_PATTERN = re.compile(r"^[A-Za-z0-9._-]{1,64}$")
_NONCE_PATTERN = re.compile(r"^[A-Za-z0-9_-]{16,128}$")
_SIGNATURE_PATTERN = re.compile(r"^v1=[0-9a-f]{64}$")


class NonceStore(Protocol):
    async def claim(self, key_id: str, nonce: str, ttl_seconds: int) -> bool: ...

    async def ping(self) -> bool: ...

    async def close(self) -> None: ...


class RedisNonceStore:
    """Redis-backed atomic nonce claims for multi-instance replay protection."""

    def __init__(self, redis_url: str) -> None:
        from redis.asyncio import Redis

        self._client = Redis.from_url(
            redis_url,
            decode_responses=True,
            socket_connect_timeout=2,
            socket_timeout=2,
            health_check_interval=30,
        )

    async def claim(self, key_id: str, nonce: str, ttl_seconds: int) -> bool:
        claimed = await self._client.set(
            f"murshi:intelligence:service-nonce:{key_id}:{nonce}",
            "1",
            ex=ttl_seconds,
            nx=True,
        )
        return claimed is True

    async def ping(self) -> bool:
        return bool(await self._client.ping())

    async def close(self) -> None:
        await self._client.aclose()


@dataclass(frozen=True, slots=True)
class ServicePrincipal:
    key_id: str


def signature_payload(
    *,
    timestamp: str,
    nonce: str,
    method: str,
    path_and_query: str,
    body: bytes,
) -> bytes:
    body_digest = hashlib.sha256(body).hexdigest()
    canonical = "\n".join(
        ("v1", timestamp, nonce, method.upper(), path_and_query, body_digest)
    )
    return canonical.encode("utf-8")


def create_signature(
    secret: bytes,
    *,
    timestamp: str,
    nonce: str,
    method: str,
    path_and_query: str,
    body: bytes,
) -> str:
    message = signature_payload(
        timestamp=timestamp,
        nonce=nonce,
        method=method,
        path_and_query=path_and_query,
        body=body,
    )
    digest = hmac.new(secret, message, hashlib.sha256).hexdigest()
    return f"v1={digest}"


def _unauthenticated() -> HTTPException:
    return HTTPException(status_code=401, detail="UNAUTHENTICATED")


async def require_internal_request(
    request: Request,
    x_service_key_id: str | None = Header(default=None, alias="X-Service-Key-Id"),
    x_service_timestamp: str | None = Header(default=None, alias="X-Service-Timestamp"),
    x_service_nonce: str | None = Header(default=None, alias="X-Service-Nonce"),
    x_service_signature: str | None = Header(default=None, alias="X-Service-Signature"),
) -> ServicePrincipal:
    settings: Settings = request.app.state.settings
    nonce_store: NonceStore | None = request.app.state.nonce_store

    if not settings.readiness_configured:
        raise HTTPException(status_code=503, detail="SERVICE_AUTH_NOT_CONFIGURED")

    if not all((x_service_key_id, x_service_timestamp, x_service_nonce, x_service_signature)):
        raise _unauthenticated()

    assert x_service_key_id is not None
    assert x_service_timestamp is not None
    assert x_service_nonce is not None
    assert x_service_signature is not None

    if _KEY_ID_PATTERN.fullmatch(x_service_key_id) is None:
        raise _unauthenticated()
    if _NONCE_PATTERN.fullmatch(x_service_nonce) is None:
        raise _unauthenticated()
    if _SIGNATURE_PATTERN.fullmatch(x_service_signature) is None:
        raise _unauthenticated()

    secret = settings.internal_auth_keys.get(x_service_key_id)
    if secret is None:
        raise _unauthenticated()

    if not x_service_timestamp.isdecimal():
        raise _unauthenticated()

    issued_at = int(x_service_timestamp)
    if abs(int(time.time()) - issued_at) > settings.clock_skew_seconds:
        raise _unauthenticated()

    try:
        body = await request.body()
    except Exception:
        raise HTTPException(status_code=400, detail="INVALID_REQUEST_BODY") from None

    path_and_query = request.url.path
    if request.url.query:
        path_and_query = f"{path_and_query}?{request.url.query}"

    expected = create_signature(
        secret,
        timestamp=x_service_timestamp,
        nonce=x_service_nonce,
        method=request.method,
        path_and_query=path_and_query,
        body=body,
    )
    if not hmac.compare_digest(expected, x_service_signature):
        raise _unauthenticated()

    if nonce_store is None:
        raise HTTPException(status_code=503, detail="AUTH_REPLAY_GUARD_UNAVAILABLE")

    try:
        claimed = await nonce_store.claim(
            x_service_key_id,
            x_service_nonce,
            settings.nonce_ttl_seconds,
        )
    except Exception:
        raise HTTPException(status_code=503, detail="AUTH_REPLAY_GUARD_UNAVAILABLE") from None

    if not claimed:
        raise _unauthenticated()

    return ServicePrincipal(key_id=x_service_key_id)
