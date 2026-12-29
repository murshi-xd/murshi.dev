from __future__ import annotations

from typing import TypedDict

from app.privacy.types import SanitizedChatRequest


class ProviderMessage(TypedDict):
    role: str
    content: str


class ProviderPayload(TypedDict):
    mode: str
    page_path: str
    messages: list[ProviderMessage]
    privacy_policy_version: str


def build_provider_payload(request: SanitizedChatRequest) -> ProviderPayload:
    """Build an allowlisted provider payload from a sanitised capability object.

    Raw ChatRequest/Pydantic objects and plain strings are deliberately rejected.
    No provider adapter should accept a browser request directly.
    """
    if not isinstance(request, SanitizedChatRequest):
        raise TypeError("provider egress requires a SanitizedChatRequest")

    messages: list[ProviderMessage] = [
        {"role": item.role, "content": item.content}
        for item in request.history
    ]
    messages.append({"role": "user", "content": request.message})

    return {
        "mode": request.mode,
        "page_path": request.page_path,
        "messages": messages,
        "privacy_policy_version": request.policy_version,
    }
