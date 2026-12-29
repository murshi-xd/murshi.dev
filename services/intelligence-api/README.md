# Murshi.dev Intelligence API

Private Python service for the Murshi.dev Intelligence Engine.

## Current implementation

### API and privacy foundation

- FastAPI application and strict Pydantic request/error contracts.
- HMAC-SHA256 service-to-service authentication, timestamp validation, Redis-backed atomic nonce replay protection and streamed request-size enforcement.
- Liveness/readiness checks and non-root API and worker Docker images.
- Presidio PII detection with an English spaCy NER model and UK-specific recognisers.
- Seven-layer chat privacy boundary with metadata-only audit events, a sanitised-only provider capability and output DLP.
- All supplied conversation history is scanned again. Credentials are blocked; recognised PII is replaced with entity-typed placeholders.
- Visitor chat generation remains disabled. No LLM answer generation, transcript persistence or public assistant UI is connected.

### Public knowledge ingestion and worker

- Strict projection of the CMS published-record contract; unknown fields and oversized records are rejected.
- Supabase source reader uses the publishable key, existing public RLS policy and explicit published-only filter. It never reads revision history or uses a service-role key for content.
- Deterministic structured-content normalisation excludes internal/known-sensitive field names and maps records to canonical public routes.
- Existing privacy output-DLP runs before embeddings. Detected PII is redacted; secret findings quarantine the record; privacy-control failures fail closed and are retryable.
- Section-aware chunking uses bounded overlap and a versioned chunking policy.
- PostgreSQL outbox/index-state repository uses asyncpg with TLS certificate validation and a dedicated murshi_ai_indexer NOLOGIN permission role.
- The outbox stores source UUIDs and operations only. The bounded async consumer renews leases, cancels work when ownership is lost, retries with capped exponential backoff and jitter, and dead-letters exhausted jobs.
- Per-source leases and fencing tokens serialize updates; idempotent writes, orphan-vector cleanup and source-wide deletion handle interrupted updates and unpublish/archive/delete.
- Amazon Bedrock Titan Text Embeddings V2 adapter uses Boto3's default credential chain, configurable region and 256/512/1024 dimensions.
- Pinecone adapter uses the versioned 2026-10 REST data plane, fixed public namespace, bounded batches, safe transient retries and source/version-scoped deletion.
- A separate non-root worker image runs the indexing worker. Provider adapters and worker packaging are tested with fakes and mock transports.

### Read-only retrieval milestone

- Internal POST /v1/retrieve route is HMAC-authenticated and protected by the same bounded request middleware as other API routes.
- The query is passed through the existing seven-layer input privacy shield. The retrieval service accepts only the typed SanitizedChatRequest capability, and only that sanitised query reaches Bedrock.
- Pinecone queries are pinned to the public namespace and request metadata without vector values. Candidate metadata is treated as untrusted input and strictly validated.
- Retrieval uses dense vector recall followed by BM25 lexical reranking and reciprocal-rank fusion over that bounded dense candidate set. This is not yet an independent sparse/lexical recall index.
- Before evidence is returned, the service checks the active PostgreSQL source version, re-fetches the CMS record through the published-only public reader, normalises it, runs output DLP again, recomputes the deterministic source-version hash and verifies the exact chunk text, heading, route and title.
- Draft, archived, deleted, quarantined, outdated, mismatched or unverifiable chunks are not returned. Any provider, database, CMS or privacy-control failure fails closed with a generic response.
- Response evidence contains a stable citation reference, current source title/type/path, heading, chunk index, safe excerpt and retrieval score. The visitor-safe trace exposes the logical index alias, namespace, strategy/model/policy versions and candidate/staleness counts; no query text or Pinecone host is exposed.
- Explicit no-answer outcomes cover empty retrieval, low relevance and no current published evidence. The initial similarity threshold (0.35) is provisional and must be calibrated with a labelled evaluation set before production.
- Retrieval returns evidence only. It does not call a generative model or claim to have authored an answer.

### Retrieval database permissions

The additive retrieval migration creates the NOLOGIN role murshi_ai_retriever. A separate managed login must be granted membership in that role. The role can read only source_entry_id, source_version, status and updated_at from private.ai_index_state; it cannot read queue rows, vector IDs or lease tokens, and has no write privileges. The API uses RETRIEVAL_DATABASE_URL, not the indexer or service-role credential. The SQL smoke test verifies this boundary on disposable PostgreSQL.

## Install and test

Python 3.13 is required.

API runtime, including query embedding:

    python -m pip install -r requirements.txt

Worker runtime:

    python -m pip install -r requirements-worker.txt

Development/test environment:

    python -m pip install -r requirements-dev.txt
    python -m pip check
    python -m compileall -q app tests
    python -m pytest -q

## Run locally

Run the API:

    uvicorn app.main:app --reload --port 8000

Run the indexer worker only after the staging credentials and dependencies are configured:

    python -m app.ingestion.run_worker

The container images are separate:

    docker build --file Dockerfile --tag murshi-intelligence-api .
    docker build --file Dockerfile.worker --tag murshi-intelligence-worker .

Both images run as a non-root user. The worker has no inbound HTTP listener.

## Configuration

Copy .env.example and set values through a local secret manager or deployment secret store. Never put these values in NEXT_PUBLIC_ variables.

- INTERNAL_AUTH_KEYS and REDIS_URL protect internal service requests and nonce replay.
- SUPABASE_PROJECT_URL and SUPABASE_PUBLISHABLE_KEY read the public CMS projection under RLS.
- INDEXER_DATABASE_URL is used only by the background worker. Its login must be a member of murshi_ai_indexer.
- RETRIEVAL_DATABASE_URL is a distinct database login granted membership only in murshi_ai_retriever.
- PINECONE_INDEX_HOST must be the exact HTTPS host returned by the Pinecone index description; PINECONE_API_KEY is runtime-only.
- AWS_REGION, BEDROCK_EMBEDDING_MODEL_ID and BEDROCK_EMBEDDING_DIMENSIONS configure the approved Titan model. Prefer an AWS task role scoped to bedrock:InvokeModel for the approved model.
- RETRIEVAL_MIN_VECTOR_SCORE defaults to 0.35. This is a provisional threshold, not a production-calibrated confidence value.

The PostgreSQL permission roles are NOLOGIN groups. Create managed logins separately through the database administration workflow and grant each login membership in only the relevant role. Do not connect using postgres, service_role or an owner credential.

Create the Pinecone index separately with the exact configured dimension and cosine metric. Choose its cloud region only after the regional/data-processing review; Pinecone does not offer an AWS eu-west-2 index region. The source code does not create or configure the physical index.

## Privacy and source boundary

Only records whose current CMS status is exactly published are eligible for the public knowledge index. Drafts, review records, planned content, in-development course outlines, archived records, revisions and visitor conversations are never indexed. Queue events contain source pointers only; the worker re-fetches the current record before processing.

The initial PII detector is English-first and cannot guarantee detection of every personal or special-category data value. Entity placeholders are non-reversible redactions, not a claim of complete anonymisation. A labelled precision/recall benchmark and multilingual validation are still required. No legal compliance certification or complete PII-leakage guarantee is claimed.

The worker runs output-DLP over every CMS document before embeddings. Detector/audit failures block indexing. The service must not send raw CMS text or raw visitor query text to Bedrock, Pinecone, logs or traces. Any provider adapter change must preserve this boundary and pass synthetic privacy canaries.

No visitor chat content is sent to Pinecone. No raw transcript persistence is implemented.

## Freshness and retrieval limitations

Pinecone writes/deletes are eventually consistent. Request-time retrieval does not trust vector metadata as the source of truth. It checks the active index-state row and current published CMS record, recomputes the source-version hash with the same policy/chunking/model versions, and confirms that the retrieved chunk still exists unchanged. A timeout or unavailable privacy audit aborts retrieval rather than returning unverified evidence.

The initial lexical stage uses BM25 only to reorder dense candidates; it cannot retrieve a relevant document that dense recall failed to return. A separate sparse or full-text recall channel requires an explicitly provisioned hybrid index and a measured migration/evaluation plan. The first relevance threshold is also provisional. Both must be addressed in retrieval evaluation before the public UI is enabled.

Retrieved CMS text is untrusted data. Any future generation prompt must explicitly separate evidence from instructions and test prompt-injection cases. This milestone does not generate answers and does not enable visitor chat.

## Supabase migration and deployment boundary

The migrations under supabase/migrations create the private outbox/index state and the read-only retrieval permission role. They have been added for review and CI smoke tests; they have not been applied to the live Supabase project. Validate them on disposable/staging PostgreSQL and create the separate managed logins through the controlled database workflow before staging.

No AWS, Supabase or Pinecone resource is created by this repository change. No live credential, cloud secret, queue consumer or production deployment configuration is modified.
