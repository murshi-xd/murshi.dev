from __future__ import annotations

from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import Depends, FastAPI, Request
from fastapi.responses import JSONResponse

from app.config import Settings
from app.schemas import ChatRequest, ErrorResponse, HealthResponse
from app.security import NonceStore, RedisNonceStore, require_internal_request


def create_app(
    settings: Settings | None = None,
    nonce_store: NonceStore | None = None,
) -> FastAPI:
    resolved_settings = settings or Settings.from_env()
    owns_nonce_store = nonce_store is None and resolved_settings.redis_url is not None
    resolved_nonce_store = (
        RedisNonceStore(resolved_settings.redis_url)
        if owns_nonce_store and resolved_settings.redis_url is not None
        else nonce_store
    )

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        yield
        if owns_nonce_store and isinstance(resolved_nonce_store, RedisNonceStore):
            await resolved_nonce_store.close()

    docs_enabled = resolved_settings.environment != "production"
    app = FastAPI(
        title="Murshi.dev Intelligence API",
        version="0.1.0",
        docs_url="/docs" if docs_enabled else None,
        redoc_url="/redoc" if docs_enabled else None,
        openapi_url="/openapi.json" if docs_enabled else None,
        lifespan=lifespan,
    )
    app.state.settings = resolved_settings
    app.state.nonce_store = resolved_nonce_store

    @app.middleware("http")
    async def request_safety_headers(request: Request, call_next):
        if request.method in {"POST", "PUT", "PATCH"}:
            content_length = request.headers.get("content-length")
            if content_length is not None:
                if not content_length.isdecimal():
                    return JSONResponse(
                        status_code=400,
                        content={"detail": "INVALID_CONTENT_LENGTH"},
                    )
                if int(content_length) > resolved_settings.max_request_bytes:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "REQUEST_TOO_LARGE"},
                    )

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Request-ID"] = str(uuid4())
        return response

    @app.get("/health/live", response_model=HealthResponse, include_in_schema=False)
    async def liveness() -> HealthResponse:
        return HealthResponse(status="ok")

    @app.get("/health/ready", response_model=HealthResponse, include_in_schema=False)
    async def readiness(request: Request):
        if not resolved_settings.readiness_configured:
            return JSONResponse(
                status_code=503,
                content=HealthResponse(status="not_ready").model_dump(),
            )

        store: NonceStore | None = request.app.state.nonce_store
        if store is None:
            return JSONResponse(
                status_code=503,
                content=HealthResponse(status="not_ready").model_dump(),
            )

        try:
            available = await store.ping()
        except Exception:
            available = False

        if not available:
            return JSONResponse(
                status_code=503,
                content=HealthResponse(status="not_ready").model_dump(),
            )

        return HealthResponse(status="ok")

    @app.post(
        "/v1/chat",
        response_model=ErrorResponse,
        status_code=503,
        dependencies=[Depends(require_internal_request)],
        include_in_schema=docs_enabled,
    )
    async def chat(_: ChatRequest) -> JSONResponse:
        # Deliberately unavailable until privacy and retrieval stages are implemented.
        # The validated request is not logged, stored, embedded or forwarded.
        error = ErrorResponse(
            code="CHAT_PIPELINE_NOT_CONFIGURED",
            message="The assistant pipeline is not enabled yet.",
            trace_id=str(uuid4()),
        )
        return JSONResponse(status_code=503, content=error.model_dump())

    return app


app = create_app()
