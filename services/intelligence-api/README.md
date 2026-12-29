# Murshi.dev Intelligence API

Private Python service for the Murshi.dev Intelligence Engine.

## Phase 1 status

This milestone creates the service boundary only:

- FastAPI application and typed request/error contracts.
- Readiness and liveness endpoints.
- HMAC-SHA256 service-to-service authentication.
- Timestamp validation and Redis-backed atomic nonce claims to reject replayed requests across service instances.
- ASGI request-size guard for both declared and streamed request bodies.
- Non-root Docker image and isolated API test workflow.

The chat route deliberately returns `CHAT_PIPELINE_NOT_CONFIGURED` after authentication and request validation. No prompt is sent to an LLM, no content is retrieved, no PII scanner is claimed to be active, and no request message is stored or logged. Do not connect the Next.js BFF to this route until the privacy pipeline and RAG workflow are implemented and tested.

## Requirements

- Python 3.13
- Redis 7.2 or newer
- Docker (optional)

Python dependency versions are pinned in `requirements.txt` and `requirements-dev.txt`. Review and regenerate pins as part of dependency maintenance.

## Local development

From this directory:

1. Create and activate a virtual environment.
2. Install dependencies with `python -m pip install -r requirements-dev.txt`.
3. Start a local Redis instance, for example with `docker run --rm --name murshi-intelligence-redis -p 6379:6379 redis:8.2.1`.
4. Copy `.env.example` to `.env` and export its values in your shell. Generate a fresh local secret; never reuse a production key:

   `python -c "import secrets; print(secrets.token_urlsafe(48))"`

5. Set `INTERNAL_AUTH_KEYS` to a JSON object such as `{"local-dev":"<generated-secret>"}`.
6. Start the API with `uvicorn app.main:app --reload --port 8000`.

The API is not ready unless the service key configuration is valid and Redis is reachable. Liveness remains available when dependencies are unavailable.

## Endpoints

- `GET /health/live`: process liveness only; does not assert dependencies are healthy.
- `GET /health/ready`: returns `200` only when service authentication is configured and the nonce store responds; otherwise returns a generic `503`.
- `POST /v1/chat`: private, HMAC-authenticated contract. It intentionally returns `503 CHAT_PIPELINE_NOT_CONFIGURED` until privacy and retrieval are implemented.

Interactive API documentation is enabled outside the production environment and disabled when `APP_ENV=production`.

## Internal request authentication

Each BFF-to-service request must include:

- `X-Service-Key-Id`
- `X-Service-Timestamp` (Unix seconds)
- `X-Service-Nonce` (16–128 URL-safe characters)
- `X-Service-Signature` (`v1=<hex-sha256-hmac>`)

The signature is HMAC-SHA256 over this canonical UTF-8 message, with newline separators:

```text
v1
<timestamp>
<nonce>
<uppercase-method>
<path-and-query>
<lowercase-hex-sha256-of-raw-body>
```

The key ID selects a secret from `INTERNAL_AUTH_KEYS`. Secrets must contain at least 32 UTF-8 bytes. Use multiple key IDs during controlled rotation. Requests outside the configured clock-skew window, requests with an invalid signature, and previously claimed nonces are rejected. Redis stores nonce claims atomically with a TTL covering at least twice the accepted clock-skew window.

Never log the canonical message, signature, secret, request body or visitor transcript. Do not expose the service key to browser code.

## Tests

Run `python -m pytest -q`. The test suite uses an in-memory nonce-store fake; production code uses Redis. The CI workflow runs compile checks and the API tests on Python 3.13.
