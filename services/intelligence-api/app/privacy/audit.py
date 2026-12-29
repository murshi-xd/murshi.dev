from __future__ import annotations

import json
import logging
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from typing import Protocol
from uuid import uuid4


@dataclass(frozen=True, slots=True)
class PrivacyAuditEvent:
    event_id: str
    trace_id: str
    event_type: str
    occurred_at: str
    policy_version: str
    outcome: str
    message_count: int
    entity_counts: tuple[tuple[str, int], ...]
    reason_code: str | None = None

    @classmethod
    def create(
        cls,
        *,
        trace_id: str,
        event_type: str,
        policy_version: str,
        outcome: str,
        message_count: int,
        entity_counts: tuple[tuple[str, int], ...],
        reason_code: str | None = None,
    ) -> "PrivacyAuditEvent":
        return cls(
            event_id=str(uuid4()),
            trace_id=trace_id,
            event_type=event_type,
            occurred_at=datetime.now(timezone.utc).isoformat(),
            policy_version=policy_version,
            outcome=outcome,
            message_count=message_count,
            entity_counts=entity_counts,
            reason_code=reason_code,
        )

    def to_safe_dict(self) -> dict[str, object]:
        # This explicit projection prevents message text, detected values or
        # token mappings from ever becoming audit fields.
        return asdict(self)


class PrivacyAuditSink(Protocol):
    def write(self, event: PrivacyAuditEvent) -> None: ...


class LoggingPrivacyAuditSink:
    """Metadata-only structured audit emitter; never accepts raw text."""

    def __init__(self, logger: logging.Logger | None = None) -> None:
        self._logger = logger or logging.getLogger("murshi.privacy.audit")

    def write(self, event: PrivacyAuditEvent) -> None:
        payload = json.dumps(event.to_safe_dict(), sort_keys=True, separators=(",", ":"))
        self._logger.info("privacy_audit %s", payload)
