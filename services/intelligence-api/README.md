# Murshi.dev Intelligence API

Private Python service for the Murshi.dev Intelligence Engine.

## Phase 1 and Phase 2 status

This milestone creates the service boundary only:

- FastAPI application and typed request/error contracts.
- Readiness and liveness endpoints.
- HMAC-SHA256 service-to-service authentication.
- Timestamp validation and Redis-backed atomic nonce claims to reject replayed requests across service instances.
- ASGI request-size guard for both declared and streamed request bodies.
- Non-root Docker image and isolated API test workflow.\n- Presidio PII detection with the English spaCy NER model and UK-specific recognisers.\n- Seven-layer chat boundary: request minimisation, PII/secret detection, risk policy, typed replacement tokens, sanitised-only provider contract, output DLP and metadata-only privacy audit.\n- Every supplied history message is scanned again; credential-like secrets are blocked, while recognised PII is replaced with entity-specific placeholders.\n- Readiness now requires the privacy model to initialise as well as valid service authentication and Redis.

The chat route verifies service authentication, validates the request, sanitises the current message and all supplied history, emits metadata-only privacy audit events, and then deliberately returns `CHAT_PIPELINE_NOT_CONFIGURED`. High-risk credentials/secrets are blocked. Recognised personal data is replaced with typed placeholders and the sanitised text is rescanned before a future provider boundary. If detection, sanitisation verification or audit emission fails, the request is blocked. No LLM, embedding provider, Pinecone or CMS retrieval is connected yet; sanitised requests are not persisted.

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

The API is not ready unless the service key configuration is valid, Redis is reachable and the Presidio/spaCy privacy pipeline initialises successfully. Liveness remains available when dependencies are unavailable.

## Privacy boundary

All visitor text and supplied conversation history is processed by the privacy pipeline before any future model or retrieval provider boundary. The current release uses non-reversible, entity-typed replacement placeholders; it does not retain token-to-identity mappings. High-risk credential patterns are blocked. Audit records contain only trace/policy metadata and detected entity category counts.

The configured detector currently targets English text using the pinned `en_core_web_sm` model and custom UK recognisers. It is not a guarantee that all personal or special-category data will be detected. Multilingual recognisers, labelled precision/recall measurement, durable protected audit storage, and a live provider adapter remain follow-up work. The chat route stays disabled until those subsequent controls are reviewed.

## Verification

From this directory run:

```bash
python -m compileall -q app tests
python -m pytest -q
```

The privacy tests include synthetic email, telephone, person-name, UK identifier, health-context and credential examples; they also assert sanitisation of conversation history, metadata-only audit output, provider-egress typing, output DLP and fail-closed detector/audit behaviour. Synthetic test inputs are not production quality metrics.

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
