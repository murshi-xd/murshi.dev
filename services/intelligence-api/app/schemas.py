from __future__ import annotations

from typing import Literal
from urllib.parse import unquote

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

ChatMode = Literal["recruiter", "engineer", "learner", "general"]


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4_000)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    conversation_id: str | None = Field(default=None, min_length=16, max_length=64, pattern=r"^[A-Za-z0-9_-]{16,64}$")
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


class RetrievalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    query: str = Field(min_length=1, max_length=4_000)
    top_k: int = Field(default=6, ge=1, le=12)


class RetrievalEvidenceResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    citation_id: str = Field(pattern=r"^EVD-[a-f0-9]{12}$")
    title: str = Field(min_length=1, max_length=240)
    content_type: str
    slug: str
    canonical_path: str
    heading: str
    chunk_index: int = Field(ge=0)
    excerpt: str = Field(min_length=1, max_length=900)
    vector_score: float = Field(ge=-1.0, le=1.0)
    lexical_rank: int | None = Field(default=None, ge=1)
    fusion_score: float = Field(gt=0)
    source_version: str = Field(pattern=r"^[a-f0-9]{12}$")
    source_updated_at: str


class RetrievalTraceResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    trace_id: str
    index_alias: Literal["murshi-public-content"]
    namespace: Literal["public"]
    retrieval_strategy: Literal["dense-recall+bm25-rerank+rrf-v1"]
    embedding_model_version: str
    privacy_policy_version: str
    dense_candidate_count: int = Field(ge=0)
    relevant_candidate_count: int = Field(ge=0)
    stale_rejected_count: int = Field(ge=0)
    evidence_count: int = Field(ge=0)
    min_vector_score: float = Field(ge=-1.0, le=1.0)


class RetrievalResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    decision: Literal["answerable", "no_answer"]
    no_answer_reason: Literal[
        "no_candidates",
        "low_relevance",
        "no_current_published_sources",
    ] | None = None
    evidence: list[RetrievalEvidenceResponse] = Field(max_length=12)
    trace: RetrievalTraceResponse


class ErrorResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str
    message: str
    trace_id: str


class HealthResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ok", "not_ready"]
