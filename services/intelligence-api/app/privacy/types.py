from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True, slots=True)
class Detection:
    entity_type: str
    start: int
    end: int
    score: float


@dataclass(frozen=True, slots=True)
class SanitizedHistoryMessage:
    role: Literal["user", "assistant"]
    content: str


@dataclass(frozen=True, slots=True)
class SanitizedChatRequest:
    """Capability object created only after the privacy pipeline succeeds."""

    conversation_id: str | None
    page_path: str
    mode: Literal["recruiter", "engineer", "learner", "general"]
    message: str
    history: tuple[SanitizedHistoryMessage, ...]
    policy_version: str
    entity_counts: tuple[tuple[str, int], ...]


@dataclass(frozen=True, slots=True)
class PrivacyDecision:
    allowed: bool
    sanitized_request: SanitizedChatRequest | None
    code: str | None


@dataclass(frozen=True, slots=True)
class OutputDlpDecision:
    allowed: bool
    safe_text: str | None
    code: str | None
    entity_counts: tuple[tuple[str, int], ...]
