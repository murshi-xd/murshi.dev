from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


MAX_CONTENT_JSON_BYTES = 512_000


class CmsContentType(StrEnum):
    ARTICLE = "article"
    LEARNING_PATH = "learning_path"
    COURSE = "course"
    LESSON = "lesson"
    PROJECT = "project"
    RESOURCE = "resource"
    PROFILE = "profile"


class CmsContentStatus(StrEnum):
    PLANNED = "planned"
    DRAFT = "draft"
    REVIEW = "review"
    PUBLISHED = "published"
    ARCHIVED = "archived"
    IN_DEVELOPMENT = "in_development"


class IndexOperation(StrEnum):
    UPSERT = "upsert"
    DELETE = "delete"


class PublicContentRecord(BaseModel):
    """Narrow projection of the public CMS contract; never includes revisions or SEO."""

    model_config = ConfigDict(extra="forbid", frozen=True, str_strip_whitespace=True)

    id: UUID
    content_type: CmsContentType
    slug: str = Field(min_length=1, max_length=160, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    title: str = Field(min_length=1, max_length=240)
    summary: str | None = Field(default=None, max_length=2_000)
    description: str | None = Field(default=None, max_length=8_000)
    status: CmsContentStatus
    parent_id: UUID | None = None
    content: dict[str, Any] = Field(default_factory=dict)
    tags: list[str] = Field(default_factory=list, max_length=50)
    published_at: datetime | None = None
    updated_at: datetime

    @field_validator("content")
    @classmethod
    def validate_content_size(cls, value: dict[str, Any]) -> dict[str, Any]:
        try:
            encoded = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        except (TypeError, ValueError) as exc:
            raise ValueError("CMS content must be JSON serialisable") from exc
        if len(encoded.encode("utf-8")) > MAX_CONTENT_JSON_BYTES:
            raise ValueError("CMS content exceeds the ingestion size limit")
        return value

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, values: list[str]) -> list[str]:
        if any(not value.strip() or len(value) > 80 for value in values):
            raise ValueError("CMS tags must be non-empty strings of at most 80 characters")
        return values


class IndexEvent(BaseModel):
    """Small event envelope. The payload is a pointer, never a content snapshot."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    event_id: UUID
    source_entry_id: UUID
    operation: IndexOperation
    occurred_at: datetime


@dataclass(frozen=True, slots=True)
class ClaimedIndexJob:
    event_id: UUID
    source_entry_id: UUID
    operation: IndexOperation
    attempt_count: int
    claim_token: UUID


@dataclass(frozen=True, slots=True)
class CanonicalDocument:
    source_entry_id: UUID
    content_type: str
    slug: str
    title: str
    canonical_path: str
    text: str


@dataclass(frozen=True, slots=True)
class DocumentChunk:
    ordinal: int
    heading: str
    text: str


@dataclass(frozen=True, slots=True)
class VectorRecord:
    id: str
    values: tuple[float, ...]
    metadata: dict[str, str | int | float | bool]


@dataclass(frozen=True, slots=True)
class VectorMatch:
    """Untrusted metadata returned from the vector provider; validate before use."""

    id: str
    score: float
    metadata: dict[str, Any]


@dataclass(frozen=True, slots=True)
class IndexState:
    source_entry_id: UUID
    source_version: str | None
    status: str
    vector_ids: tuple[str, ...]
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class IngestionResult:
    source_entry_id: UUID
    status: str
    changed: bool
    vector_count: int
    source_version: str | None
