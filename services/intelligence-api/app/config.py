from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass
from typing import Mapping

_KEY_ID_PATTERN = re.compile(r"^[A-Za-z0-9._-]{1,64}$")


@dataclass(frozen=True, slots=True)
class Settings:
    environment: str
    service_name: str
    internal_auth_keys: Mapping[str, bytes]
    redis_url: str | None
    clock_skew_seconds: int = 60
    nonce_ttl_seconds: int = 180
    max_request_bytes: int = 65_536
    auth_configuration_valid: bool = True

    @property
    def readiness_configured(self) -> bool:
        return (
            self.auth_configuration_valid
            and bool(self.internal_auth_keys)
            and self.redis_url is not None
            and self.clock_skew_seconds > 0
            and self.nonce_ttl_seconds >= self.clock_skew_seconds * 2
            and self.max_request_bytes > 0
        )

    @classmethod
    def from_env(cls) -> Settings:
        raw_keys = os.getenv("INTERNAL_AUTH_KEYS", "").strip()
        keys: dict[str, bytes] = {}
        auth_configuration_valid = True

        try:
            parsed_keys = json.loads(raw_keys) if raw_keys else {}
        except json.JSONDecodeError:
            parsed_keys = {}
            auth_configuration_valid = False

        if not isinstance(parsed_keys, dict) or not parsed_keys:
            auth_configuration_valid = False
        else:
            for key_id, secret in parsed_keys.items():
                if (
                    not isinstance(key_id, str)
                    or _KEY_ID_PATTERN.fullmatch(key_id) is None
                    or not isinstance(secret, str)
                    or len(secret.encode("utf-8")) < 32
                ):
                    auth_configuration_valid = False
                    continue
                keys[key_id] = secret.encode("utf-8")

        try:
            clock_skew_seconds = int(os.getenv("INTERNAL_AUTH_CLOCK_SKEW_SECONDS", "60"))
            nonce_ttl_seconds = int(os.getenv("INTERNAL_AUTH_NONCE_TTL_SECONDS", "180"))
            max_request_bytes = int(os.getenv("MAX_REQUEST_BYTES", "65536"))
        except ValueError:
            clock_skew_seconds = 60
            nonce_ttl_seconds = 180
            max_request_bytes = 65_536
            auth_configuration_valid = False

        if (
            clock_skew_seconds <= 0
            or nonce_ttl_seconds < clock_skew_seconds * 2
            or max_request_bytes <= 0
        ):
            auth_configuration_valid = False

        redis_url = os.getenv("REDIS_URL", "").strip() or None

        return cls(
            environment=os.getenv("APP_ENV", "development").strip().lower(),
            service_name=os.getenv("SERVICE_NAME", "murshi-intelligence-api").strip(),
            internal_auth_keys=keys,
            redis_url=redis_url,
            clock_skew_seconds=clock_skew_seconds,
            nonce_ttl_seconds=nonce_ttl_seconds,
            max_request_bytes=max_request_bytes,
            auth_configuration_valid=auth_configuration_valid,
        )
