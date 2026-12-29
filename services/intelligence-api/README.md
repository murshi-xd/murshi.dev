# Murshi.dev Intelligence API

Private Python service for the Murshi.dev Intelligence Engine.

## Current implementation

### API and privacy foundation

- FastAPI application and strict typed request/error contracts.
- HMAC-SHA256 service-to-service authentication, timestamp validation, Redis-backed atomic nonce replay protection and streamed request-size enforcement.
- Liveness/readiness checks and a non-root Docker image.
- Presidio PII detection with an English spaCy NER model and UK-specific recognisers.
- Seven-layer chat privacy boundary with metadata-only audit events, sanitised-only provider capability and output DLP.
- All supplied conversation history is scanned again. Credentials are blocked; recognised PII is replaced with entity-typed placeholders.
- Chat remains deliberately disabled after the privacy boundary. No LLM, embeddings or vector retrieval is connected to the visitor route.

### Public knowledge ingestion core

- Strict projection of the CMS published-record contract; unknown fields and oversized records are rejected.
- Supabase reader uses the publishable key, existing public RLS policy and explicit published-only filter. It never reads revision history or uses a service-role key for content.
- Deterministic conversion of structured CMS records into text, with internal/private field exclusions and canonical website paths.
- Existing privacy output-DLP runs before embedding. Detected PII is redacted; secret findings quarantine the record; unavailable privacy controls fail closed and are retryable.
- Section-aware chunking uses bounded overlap and a versioned chunking policy.
- Provider-neutral embedding, vector-index and index-state interfaces.
- Deterministic versioned vector IDs, policy-aware content hashing and per-source leases.
- Upsert-before-delete updates, filter-based orphan cleanup, and source-wide vector removal on unpublish/archive/delete.
- A private Supabase outbox migration captures source UUIDs and operations only. Rapid updates are coalesced per source without content-derived queue hashes.
- A Postgres-backed repository uses a dedicated `murshi_ai_indexer` NOLOGIN role, RLS, SECURITY INVOKER database functions and TLS-verified asyncpg connections.
- A bounded async consumer renews job leases, cancels work when ownership is lost, uses exponential backoff with jitter, and records allowlisted error codes only.

The ingestion worker core, Postgres repository contract and outbox consumer are covered by deterministic tests. Bedrock Titan Text Embeddings V2 and Pinecone REST adapters plus a worker entrypoint are implemented, but are not wired to any live credentials or resources. The migration is committed for review but has not been applied to the Supabase project. No live credentials or production resources are changed.

## Requirements

- Python 3.13
- Redis 7.2 or newer for the private API replay store
- Docker (optional)

Install from this directory:

    python -m pip install -r requirements-dev.txt

Run the API locally:

    uvicorn app.main:app --reload --port 8000

Run the ingestion worker (only after staging dependencies and secrets are configured):

    python -m app.ingestion.run_worker

Run checks:

    python -m compileall -q app tests
    python -m pytest -q

## Privacy and source boundary

The CMS remains the source of truth. Only records with status exactly published are eligible for the public knowledge index. Drafts, review records, in-development course outlines, archived records, revisions and visitor conversations are never indexed. Events contain source pointers only; the worker re-fetches current content before processing.

The initial PII detector is English-first and cannot guarantee detection of every personal or special-category data value. Entity placeholders are non-reversible redactions, not a claim of complete anonymisation. A labelled precision/recall benchmark and multilingual validation are still required. No legal compliance certification or complete PII-leakage guarantee is claimed.

The worker uses a narrow privacy scanner interface; detector/audit failures block indexing. The service must not send raw CMS text to an embedding provider, vector index, logs or traces. Any adapter must preserve this boundary and pass the ingestion canary suite before staging.

## Supabase migration

The migration under `supabase/migrations` creates private outbox and index-state tables plus indexer-role-only claim, renewal, completion, retry and per-source lease functions. The `murshi_ai_indexer` role is a NOLOGIN permission role; staging setup must create a separate managed login and grant membership to this role. Run the worker with `SET ROLE murshi_ai_indexer`. Configure the database URL with `sslmode=require`; the asyncpg adapter uses TLS certificate verification. Prefer a persistent backend direct connection when IPv6 is available, otherwise use session-mode pooling. The queue tables remain inaccessible to website roles. The migration is not applied to Supabase by this branch.

## Local environment

Copy `.env.example` to `.env` and configure a fresh local signing key and Redis URL. For a staging worker, configure `INDEXER_DATABASE_URL` from a TLS-required direct connection (persistent IPv6 backend) or session-mode pooler connection (IPv4-only backend), and provision a dedicated login that is a member of `murshi_ai_indexer`. Store its password, the CMS publishable key and Pinecone API key in the runtime secret manager. Use an ECS/App Runner task role for Bedrock permissions rather than static AWS access keys. Create the vector index separately with the configured dimension and cosine metric, then copy its exact host into `PINECONE_INDEX_HOST`. Select Pinecone's cloud region only after the vendor region and data-processing review; the code does not provision or move an index. The current readiness endpoint requires valid internal authentication, Redis availability and successful privacy-model initialisation.

## Known limitations

- No live LLM or embedding provider, Pinecone adapter, LangGraph runtime, visitor chat UI, Next.js BFF, durable privacy-audit database or public evidence panel is connected.
- The indexing outbox migration is not applied. The queue consumer and Postgres adapters are implemented but no worker process is configured until a concrete embedding and vector provider adapter is approved.
- The embedding model, Pinecone region, index dimension/metric, provider retention and deployment topology require staging validation and owner approval.
- The current detector coverage is English-first. Synthetic tests are not a measured privacy precision/recall benchmark.
- The initial provider adapter uses Titan Text Embeddings V2 at the configured dimension (default 1024) in the AWS region; staging must use the same dimensions and cosine metric when creating the Pinecone index.
- The Pinecone adapter uses the fixed `public` namespace and the index host returned by Pinecone's control-plane `describe` response. It does not create or configure an index.
- Pinecone writes/deletes are eventually consistent; the retrieval milestone must account for source-version activation and re-check the current published source before releasing citations.
- Structured application logs contain privacy metadata only; protected durable audit storage and an operator dashboard remain future work.

No production credentials, resources, secrets or deployment configuration are modified by this repository milestone.
