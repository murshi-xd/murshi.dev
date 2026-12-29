from __future__ import annotations

from typing import Protocol
from urllib.parse import urlsplit
from uuid import UUID

import httpx

from app.ingestion.contracts import PublicContentRecord


CMS_SELECT = (
    "id,content_type,slug,title,summary,description,status,parent_id,"
    "content,tags,published_at,updated_at"
)


class CmsReadError(RuntimeError):
    """Safe CMS adapter error; response bodies are deliberately not retained."""


class PublicContentSource(Protocol):
    async def get_by_id(self, entry_id: UUID) -> PublicContentRecord | None: ...


class SupabasePublicContentSource:
    """Reads only published CMS rows using the public key and existing RLS policy."""

    def __init__(
        self,
        project_url: str,
        publishable_key: str,
        *,
        client: httpx.AsyncClient | None = None,
        timeout_seconds: float = 5.0,
    ) -> None:
        normalised_url = project_url.strip()
        parsed = urlsplit(normalised_url)
        local_hosts = {"localhost", "127.0.0.1"}
        if (
            parsed.scheme not in {"https", "http"}
            or not parsed.hostname
            or parsed.username is not None
            or parsed.password is not None
            or parsed.query
            or parsed.fragment
            or (parsed.scheme != "https" and parsed.hostname not in local_hosts)
        ):
            raise ValueError("Supabase project URL must be a valid HTTPS URL")
        if not publishable_key.strip():
            raise ValueError("Supabase publishable key is required")

        self._base_url = normalised_url.rstrip("/")
        self._publishable_key = publishable_key.strip()
        self._owns_client = client is None
        self._client = client or httpx.AsyncClient(
            timeout=httpx.Timeout(timeout_seconds, connect=2.0),
            follow_redirects=False,
        )

    async def get_by_id(self, entry_id: UUID) -> PublicContentRecord | None:
        try:
            response = await self._client.get(
                f"{self._base_url}/rest/v1/content_entries",
                params={
                    "select": CMS_SELECT,
                    "id": f"eq.{entry_id}",
                    "status": "eq.published",
                    "limit": "2",
                },
                headers={
                    "apikey": self._publishable_key,
                    "Accept": "application/json",
                },
            )
        except httpx.HTTPError as exc:
            raise CmsReadError("CMS source is temporarily unavailable") from exc

        if response.status_code != 200:
            raise CmsReadError("CMS source returned an unsuccessful response")

        try:
            payload = response.json()
        except ValueError as exc:
            raise CmsReadError("CMS source returned invalid JSON") from exc

        if not isinstance(payload, list) or len(payload) > 1:
            raise CmsReadError("CMS source violated the single-record contract")
        if not payload:
            # RLS and the explicit published filter intentionally make drafts,
            # archived content and deleted rows indistinguishable from absence.
            return None

        try:
            record = PublicContentRecord.model_validate(payload[0])
        except Exception as exc:
            raise CmsReadError("CMS source record failed contract validation") from exc

        if record.status.value != "published":
            raise CmsReadError("CMS source returned a non-published record")
        return record

    async def close(self) -> None:
        if self._owns_client:
            await self._client.aclose()
