from __future__ import annotations

from typing import Any

from fastapi.responses import JSONResponse


class _RequestBodyTooLarge(Exception):
    pass


class MaxRequestBodySizeMiddleware:
    """Enforce a request-body limit for both Content-Length and streamed bodies."""

    def __init__(self, app: Any, max_body_size: int) -> None:
        if max_body_size <= 0:
            raise ValueError("max_body_size must be positive")
        self.app = app
        self.max_body_size = max_body_size

    async def __call__(self, scope: dict[str, Any], receive: Any, send: Any) -> None:
        if scope.get("type") != "http" or scope.get("method") not in {"POST", "PUT", "PATCH"}:
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")
        if content_length is not None:
            if not content_length.isdigit():
                response = JSONResponse(
                    status_code=400,
                    content={"detail": "INVALID_CONTENT_LENGTH"},
                )
                await response(scope, receive, send)
                return
            if int(content_length) > self.max_body_size:
                response = JSONResponse(
                    status_code=413,
                    content={"detail": "REQUEST_TOO_LARGE"},
                )
                await response(scope, receive, send)
                return

        received_bytes = 0

        async def limited_receive() -> dict[str, Any]:
            nonlocal received_bytes
            message = await receive()
            if message.get("type") == "http.request":
                received_bytes += len(message.get("body", b""))
                if received_bytes > self.max_body_size:
                    raise _RequestBodyTooLarge
            return message

        try:
            await self.app(scope, limited_receive, send)
        except _RequestBodyTooLarge:
            response = JSONResponse(
                status_code=413,
                content={"detail": "REQUEST_TOO_LARGE"},
            )
            await response(scope, receive, send)
