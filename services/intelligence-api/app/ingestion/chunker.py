from __future__ import annotations

import re

from app.ingestion.contracts import DocumentChunk


CHUNKING_VERSION = "section-chunker-v1"
_HEADING = re.compile(r"^(#{1,5})\s+(.+?)\s*$")


def _sections(document: str) -> list[tuple[str, str]]:
    sections: list[tuple[str, str]] = []
    current_heading = "Overview"
    current_lines: list[str] = []

    for line in document.splitlines():
        match = _HEADING.match(line)
        if match:
            if current_lines:
                sections.append((current_heading, "\n".join(current_lines).strip()))
            current_heading = match.group(2).strip()
            current_lines = []
        else:
            current_lines.append(line)

    if current_lines:
        sections.append((current_heading, "\n".join(current_lines).strip()))
    return [(heading, body) for heading, body in sections if body]


def _split_long_text(text: str, maximum: int, overlap: int) -> list[str]:
    parts: list[str] = []
    start = 0
    while start < len(text):
        end = min(start + maximum, len(text))
        if end < len(text):
            boundary = max(
                text.rfind("\n", start + int(maximum * 0.65), end),
                text.rfind(" ", start + int(maximum * 0.65), end),
            )
            if boundary > start:
                end = boundary
        part = text[start:end].strip()
        if part:
            parts.append(part)
        if end >= len(text):
            break
        next_start = max(start + 1, end - overlap)
        start = next_start
    return parts


def chunk_document(
    document: str,
    *,
    max_chars: int = 1_800,
    overlap_chars: int = 180,
) -> list[DocumentChunk]:
    if max_chars < 256:
        raise ValueError("max_chars must be at least 256")
    if overlap_chars < 0 or overlap_chars >= max_chars // 2:
        raise ValueError("overlap_chars must be between zero and half the chunk size")

    chunks: list[DocumentChunk] = []
    for heading, body in _sections(document):
        prefix = f"## {heading}\n"
        available = max_chars - len(prefix)
        if available <= 0:
            raise ValueError("heading exceeds configured chunk size")

        paragraphs = [part.strip() for part in re.split(r"\n\s*\n", body) if part.strip()]
        packed: list[str] = []
        current = ""
        for paragraph in paragraphs:
            if len(paragraph) > available:
                if current:
                    packed.append(current)
                    current = ""
                packed.extend(_split_long_text(paragraph, available, overlap_chars))
                continue
            candidate = f"{current}\n\n{paragraph}".strip() if current else paragraph
            if len(candidate) <= available:
                current = candidate
            else:
                if current:
                    packed.append(current)
                    tail = current[-overlap_chars:] if overlap_chars else ""
                    current = f"{tail}\n\n{paragraph}".strip() if tail else paragraph
                    if len(current) > available:
                        packed.extend(_split_long_text(current, available, overlap_chars))
                        current = ""
                else:
                    packed.append(paragraph)

        if current:
            packed.append(current)

        for part in packed:
            text = f"{prefix}{part}".strip()
            if text:
                chunks.append(
                    DocumentChunk(
                        ordinal=len(chunks),
                        heading=heading[:160],
                        text=text,
                    )
                )

    return chunks
