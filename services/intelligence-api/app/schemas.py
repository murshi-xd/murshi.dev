from __future__ import annotations

from enum import StrEnum
from typing import Literal
from urllib.parse import unquote

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ChatMode(StrEnum):
    RECRUITER = "recruiter"
    ENGINEER = "engineer"
    LEARNER = "learner"
    GENERAL = "general"


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4_000)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    conversation_id: str | None = Field(default=None, min_length=16, max_length=64)
    page_path: str = Field(min_length=1, max_length=512)
    mode: ChatMode
    message: str = Field(min_length=1, max_length=4_000)
    history: list[ChatMessage] = Field(default_factory=list, max_length=8)

    @field_validator("page_path")
    @classmethod
    def validate_page_path(cls, value: str) -> str:
        decoded = unquote(value)
        if (
            not decoded.startswith("/")
            or decoded.startswith("//")
            or "\\" in decoded
            or "?" in decoded
            or "#" in decoded
            or any(part in {".", ".."} for part in decoded.split("/"))
            or any(ord(char) < 32 for char in decoded)
        ):
            raise ValueError("page_path must be a safe, relative site path")
        return value

    @model_validator(mode="after")
    def validate_total_history_size(self) -> ChatRequest:
        total_chars = len(self.message) + sum(len(item.content) for item in self.history)
        if total_chars > 16_000:
            raise ValueError("message and history exceed the allowed combined size")
        return self


class ErrorResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str
    message: str
    trace_id: str


class HealthResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ok", "not_ready"]
