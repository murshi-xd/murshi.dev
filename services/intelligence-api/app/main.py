from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from functools import lru_cache
from uuid import uuid4

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.config import Settings
from app.middleware import MaxRequestBodySizeMiddleware
from app.privacy.pipeline import PrivacyPipeline
from app.schemas import (
    ChatRequest,
    ErrorResponse,
    HealthResponse,
    RetrievalRequest,
    RetrievalResponse,
)
from app.retrieval.runtime import build_retrieval_runtime
from app.retrieval.service import RetrievalService, RetrievalUnavailable
from app.security import NonceStore, RedisNonceStore, require_internal_request


logger = logging.getLogger("murshi.api")


@lru_cache(maxsize=1)
def _default_privacy_pipeline() -> PrivacyPipeline:
    return PrivacyPipeline.create_default()


def create_app(
    settings: Settings | None = None,
    nonce_store: NonceStore | None = None,
    privacy_pipeline: PrivacyPipeline | None = None,
    retrieval_service: RetrievalService | None = None,
) -> FastAPI:
    resolved_settings = settings or Settings.from_env()
    owns_nonce_store = nonce_store is None and resolved_settings.redis_url is not None
    resolved_nonce_store = (
        RedisNonceStore(resolved_settings.redis_url)
        if owns_nonce_store and resolved_settings.redis_url is not None
        else nonce_store
    )

    @asynccontextmanager
    async def lifespan(application: FastAPI):
        if application.state.privacy_pipeline is None:
            try:
                application.state.privacy_pipeline = _default_privacy_pipeline()
            except Exception:
                application.state.privacy_pipeline = None

        if (
            application.state.privacy_pipeline is not None
            and application.state.retrieval_service is None
        ):
            try:
                runtime = await build_retrieval_runtime(application.state.privacy_pipeline)
                if runtime is not None:
                    application.state.retrieval_runtime = runtime
                    application.state.retrieval_service = runtime.service
            except Exception:
                logger.error("retrieval_runtime_initialisation_failed")
        yield
        runtime = application.state.retrieval_runtime
        if runtime is not None:
            await runtime.close()
        if owns_nonce_store and isinstance(resolved_nonce_store, RedisNonceStore):
            await resolved_nonce_store.close()

    docs_enabled = resolved_settings.environment != "production"
    app = FastAPI(
        title="Murshi.dev Intelligence API",
        version="0.3.0",
        docs_url="/docs" if docs_enabled else None,
        redoc_url="/redoc" if docs_enabled else None,
        openapi_url="/openapi.json" if docs_enabled else None,
        lifespan=lifespan,
    )
    app.state.settings = resolved_settings
    app.state.nonce_store = resolved_nonce_store
    app.state.privacy_pipeline = privacy_pipeline
    app.state.retrieval_service = retrieval_service
    app.state.retrieval_runtime = None

    @app.exception_handler(RequestValidationError)
    async def safe_validation_error(
        _: Request,
        __: RequestValidationError,
    ) -> JSONResponse:
        error = ErrorResponse(
            code="INVALID_REQUEST",
            message="The request could not be validated.",
            trace_id=str(uuid4()),
        )
        return JSONResponse(status_code=422, content=error.model_dump())

    @app.middleware("http")
    async def request_safety_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Request-ID"] = str(uuid4())
        return response

    app.add_middleware(
        MaxRequestBodySizeMiddleware,
        max_body_size=resolved_settings.max_request_bytes,
    )

    @app.get("/health/live", response_model=HealthResponse, include_in_schema=False)
    async def liveness() -> HealthResponse:
        return HealthResponse(status="ok")

    @app.get("/health/ready", response_model=HealthResponse, include_in_schema=False)
    async def readiness(request: Request):
        if (
            not resolved_settings.readiness_configured
            or request.app.state.privacy_pipeline is None
        ):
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
    async def chat(payload: ChatRequest, request: Request) -> JSONResponse:
        trace_id = str(uuid4())
        pipeline: PrivacyPipeline | None = request.app.state.privacy_pipeline
        if pipeline is None:
            error = ErrorResponse(
                code="PRIVACY_PIPELINE_UNAVAILABLE",
                message="Privacy controls are unavailable; the request was not processed.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=503, content=error.model_dump())

        decision = pipeline.sanitize_chat_request(payload, trace_id=trace_id)
        if not decision.allowed:
            error = ErrorResponse(
                code=decision.code or "PRIVACY_POLICY_BLOCKED",
                message="The request could not pass privacy validation.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=422, content=error.model_dump())

        error = ErrorResponse(
            code="CHAT_PIPELINE_NOT_CONFIGURED",
            message="The assistant generation pipeline is not enabled yet.",
            trace_id=trace_id,
        )
        return JSONResponse(status_code=503, content=error.model_dump())

    @app.post(
        "/v1/retrieve",
        response_model=RetrievalResponse,
        dependencies=[Depends(require_internal_request)],
        include_in_schema=docs_enabled,
    )
    async def retrieve(payload: RetrievalRequest, request: Request):
        trace_id = str(uuid4())
        pipeline: PrivacyPipeline | None = request.app.state.privacy_pipeline
        if pipeline is None:
            error = ErrorResponse(
                code="PRIVACY_PIPELINE_UNAVAILABLE",
                message="Privacy controls are unavailable; the request was not processed.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=503, content=error.model_dump())

        privacy_input = ChatRequest(
            conversation_id=None,
            page_path="/",
            mode="general",
            message=payload.query,
            history=[],
        )
        decision = pipeline.sanitize_chat_request(privacy_input, trace_id=trace_id)
        if not decision.allowed or decision.sanitized_request is None:
            error = ErrorResponse(
                code=decision.code or "PRIVACY_POLICY_BLOCKED",
                message="The query could not pass privacy validation.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=422, content=error.model_dump())

        service: RetrievalService | None = request.app.state.retrieval_service
        if service is None:
            error = ErrorResponse(
                code="RETRIEVAL_NOT_CONFIGURED",
                message="The read-only retrieval service is not enabled.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=503, content=error.model_dump())

        try:
            return await service.retrieve(
                decision.sanitized_request,
                top_k=payload.top_k,
                trace_id=trace_id,
            )
        except RetrievalUnavailable:
            error = ErrorResponse(
                code="RETRIEVAL_UNAVAILABLE",
                message="Current public evidence could not be verified.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=503, content=error.model_dump())
        except Exception:
            logger.error("retrieval_request_failed trace_id=%s", trace_id)
            error = ErrorResponse(
                code="RETRIEVAL_UNAVAILABLE",
                message="Current public evidence could not be verified.",
                trace_id=trace_id,
            )
            return JSONResponse(status_code=503, content=error.model_dump())

    return app


app = create_app()
