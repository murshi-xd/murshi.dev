from __future__ import annotations

import re
from typing import Any

from app.ingestion.contracts import CanonicalDocument, CmsContentType, PublicContentRecord


MAX_CANONICAL_DOCUMENT_CHARS = 16_000
_OMITTED_KEYS = {
    "email", "phone", "telephone", "mobile", "address", "postcode",
    "dateofbirth", "dob", "nhs", "nhsnumber", "nino",
    "nationalinsurance", "token", "apikey", "secret", "password",
    "contactdetails", "personaldetails", "privatenotes",
    "medicalrecord", "patientrecord", "customerrecord",
    "seo", "analytics", "tracking", "internalnotes",
}
_KEY_BOUNDARY = re.compile(r"(?<=[a-z0-9])(?=[A-Z])")
_WHITESPACE = re.compile(r"[ \t]+")


class ContentNormalisationError(ValueError):
    pass


def _normalise_key(key: str) -> str:
    return re.sub(r"[^a-z0-9]", "", key.casefold())


def _label(key: str) -> str:
    value = _KEY_BOUNDARY.sub(" ", key)
    value = value.replace("_", " ").replace("-", " ").strip()
    return value[:100].title() or "Details"


def _render_value(value: Any, *, depth: int = 0) -> str:
    if depth > 8 or value is None:
        return ""
    if isinstance(value, bool):
        return "Yes" if value else "No"
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, str):
        text = _WHITESPACE.sub(" ", value).strip()
        return text if text else ""
    if isinstance(value, list):
        rendered: list[str] = []
        scalar_values = [item for item in value if isinstance(item, (str, int, float))]
        if len(scalar_values) == len(value):
            rendered.extend(f"- {_render_value(item, depth=depth + 1)}" for item in scalar_values)
        else:
            for item in value[:200]:
                item_text = _render_value(item, depth=depth + 1)
                if item_text:
                    rendered.append(item_text)
        return "\n".join(rendered)
    if isinstance(value, dict):
        parts: list[str] = []
        for key, item in value.items():
            if not isinstance(key, str) or _normalise_key(key) in _OMITTED_KEYS:
                continue
            item_text = _render_value(item, depth=depth + 1)
            if not item_text:
                continue
            heading = "#" * min(depth + 3, 5)
            parts.append(f"{heading} {_label(key)}\n{item_text}")
        return "\n\n".join(parts)
    return ""


def canonical_path(record: PublicContentRecord) -> str:
    slug = record.slug
    routes = {
        CmsContentType.ARTICLE: f"/blog/{slug}",
        CmsContentType.COURSE: f"/courses/{slug}",
        CmsContentType.PROJECT: f"/projects/{slug}",
        CmsContentType.LEARNING_PATH: "/learn",
        CmsContentType.RESOURCE: "/resources",
        CmsContentType.PROFILE: f"/author/{slug}",
    }
    if record.content_type == CmsContentType.LESSON:
        course_slug = record.content.get("courseSlug")
        if (
            not isinstance(course_slug, str)
            or re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", course_slug) is None
        ):
            raise ContentNormalisationError("Published lesson is missing a valid course slug")
        return f"/courses/{course_slug}/lessons/{slug}"
    try:
        return routes[record.content_type]
    except KeyError as exc:
        raise ContentNormalisationError("Unsupported CMS content type") from exc


def normalise_public_record(record: PublicContentRecord) -> CanonicalDocument:
    if record.status.value != "published":
        raise ContentNormalisationError("Only published CMS records can be indexed")

    parts = [f"# {record.title.strip()}"]
    if record.summary and record.summary.strip():
        parts.append(record.summary.strip())
    if record.description and record.description.strip() != (record.summary or "").strip():
        parts.append(record.description.strip())
    if record.tags:
        parts.append("Topics: " + ", ".join(tag.strip() for tag in record.tags))
    structured = _render_value(record.content)
    if structured:
        parts.append(structured)

    text = "\n\n".join(part for part in parts if part)
    text = text.replace("\x00", "").strip()
    if not text:
        raise ContentNormalisationError("Published CMS record contains no indexable text")
    if len(text) > MAX_CANONICAL_DOCUMENT_CHARS:
        raise ContentNormalisationError("Published CMS record exceeds the index document limit")

    return CanonicalDocument(
        source_entry_id=record.id,
        content_type=record.content_type.value,
        slug=record.slug,
        title=record.title,
        canonical_path=canonical_path(record),
        text=text,
    )
