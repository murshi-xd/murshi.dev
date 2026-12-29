# Murshi.dev Intelligence API

Private Python service for the Murshi.dev Intelligence Engine.

## Current implementation

### API and privacy foundation

- FastAPI application and strict Pydantic request/error contracts.
- HMAC-SHA256 service-to-service authentication, timestamp validation, Redis-backed atomic nonce replay protection and streamed request-size enforcement.
- Liveness/readiness checks and a non-root API Docker image.
- Presidio PII detection with an English spaCy NER model and UK-specific recognisers.
- Seven-layer chat privacy boundary with metadata-only audit events, a sanitised-only provider capability and output DLP.
- All supplied conversation history is scanned again. Credentials are blocked; recognised PII is replaced with entity-typed placeholders.
- The visitor chat route remains disabled after the privacy boundary. No LLM/RAG visitor endpoint, transcript persistence or public assistant UI is connected.

### Public knowledge ingestion and worker

- Strict projection of the CMS published-record contract; unknown fields and oversized records are rejected.
- Supabase source reader uses the publishable key, existing public RLS policy and explicit published-only filter. It never reads revision history or uses a service-role key for content.
- Deterministic structured-content normalisation excludes internal/known-sensitive field names and maps records to canonical public routes.
- Existing privacy output-DLP runs before embedding. Detected PII is redacted; secret findings quarantine the record; privacy-control failures fail closed and are retryable.
- Section-aware chunking uses bounded overlap and a versioned chunking policy.
- PostgreSQL outbox/index-state repository uses asyncpg with TLS certificate validation and a dedicated murshi_ai_indexer NOLOGIN permission role.
- The migration grants only the indexer role access to queue/state data; SQL functions are SECURITY INVOKER, RLS is enabled, and the service role only has the enqueue privilege needed by the CMS trigger.
- The outbox stores source UUIDs and operations only. Rapid edits are coalesced into one pending event per source without content-derived queue fingerprints.
- Bounded async consumer renews claim leases, cancels work when ownership is lost, uses capped exponential backoff with jitter and records safe error codes only. Exhausted jobs are sent to a dead-letter state.
- Per-source leases and fencing tokens serialize updates; idempotent writes, orphan-vector cleanup and source-wide deletion handle interrupted updates and unpublish/archive/delete.
- Amazon Bedrock Titan Text Embeddings V2 adapter uses Boto3's default credential chain, configurable region and 256/512/1024 dimensions.
- Pinecone adapter uses the versioned 2026-10 REST data plane, a fixed public namespace, bounded batches, safe transient retries and source/version-filtered deletion.
- A separate non-root worker image runs the ingestion worker module; the API image does not include the AWS embedding SDK.

The adapters and worker entrypoint are tested with fakes and HTTP mock transports. They are not connected to any live embedding, vector or database resources. The Supabase migration is committed for review but has not been applied. No live credentials or cloud resources are configured.

## Install and test

Python 3.13 is required.

API runtime:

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

## Worker configuration

Copy .env.example and set the worker-only values in a local secret manager or deployment secret store:

- SUPABASE_PROJECT_URL and SUPABASE_PUBLISHABLE_KEY: read only the public CMS projection under RLS.
- INDEXER_DATABASE_URL: a TLS-required PostgreSQL URL. Prefer a persistent direct backend connection when IPv6 is available; otherwise use a session-mode pooler connection.
- PINECONE_INDEX_HOST and PINECONE_API_KEY: use the exact host returned by the Pinecone describe-index control-plane response.
- AWS_REGION, BEDROCK_EMBEDDING_MODEL_ID and BEDROCK_EMBEDDING_DIMENSIONS: the approved model allowlist is Titan Text Embeddings V2. The default is eu-west-2 and 1024 dimensions.
- INDEXER_CONCURRENCY, INDEXER_POLL_INTERVAL_SECONDS, INDEXER_JOB_LEASE_SECONDS and INDEXER_MAX_ATTEMPTS: bounded worker controls.

The PostgreSQL role murshi_ai_indexer is a NOLOGIN permission role. Before staging, create a separate managed login through the database administration workflow, grant it membership to murshi_ai_indexer, and store its credential in the task secret manager. The repository performs SET ROLE murshi_ai_indexer on each connection. Do not connect using postgres, service_role or an owner credential.

For AWS, prefer an ECS/App Runner task role with bedrock:InvokeModel scoped to the approved embedding model. Do not use long-lived AWS access keys. The indexer does not need Supabase service-role credentials.

Create the Pinecone index separately with the exact configured dimension and cosine metric. Choose its cloud region only after the regional/data-processing review; Pinecone does not offer an AWS eu-west-2 index region. The source code never creates the index or derives its host. The index dimension cannot be changed after creation.

## Privacy and source boundary

Only records whose current CMS status is exactly published are eligible for the public knowledge index. Drafts, review records, planned content, in-development course outlines, archived records, revisions and visitor conversations are never indexed. Queue events contain source pointers only; the worker re-fetches the current record before processing.

The initial PII detector is English-first and cannot guarantee detection of every personal or special-category data value. Entity placeholders are non-reversible redactions, not a claim of complete anonymisation. A labelled precision/recall benchmark and multilingual validation are still required. No legal compliance certification or complete PII-leakage guarantee is claimed.

The worker runs output-DLP over every CMS document before embeddings. Detector/audit failures block indexing. The service must not send raw CMS text to Bedrock, Pinecone, logs or traces. Any provider adapter change must preserve this boundary and pass the synthetic privacy canaries.

No visitor chat content is sent to Pinecone. There is no raw transcript persistence.

## Index versioning and freshness

A source version is computed from sanitised text plus privacy-policy, chunking and embedding-model versions. Deterministic vector IDs make retries idempotent. Upsert succeeds before obsolete source versions are deleted, preserving the prior known-good version on upsert failure.

Pinecone writes/deletes are eventually consistent. An accepted delete response is not proof that data has disappeared from all query replicas. The retrieval milestone must validate current publication state and the active source version before showing a citation.

## Supabase migration and deployment boundary

The migration under supabase/migrations creates the private outbox and index-state tables, role grants and SECURITY INVOKER functions for claiming, lease renewal, completion, retry and per-source state. It has not been applied to the live Supabase project. Review the SQL and validate it on a disposable/staging database before applying it through the controlled migration workflow.

No AWS, Supabase or Pinecone resource is created by this repository change. No live credential, cloud secret or production deployment configuration is modified.

## Known limitations and next release gates

- No RAG query path, LangGraph runtime, Next.js BFF, public assistant UI, citation validator, durable privacy-audit database or public evidence panel is connected.
- The embedding and vector adapters are not yet connected to real staging resources. Their tests use fake Bedrock clients and Pinecone HTTP mock transports.
- The queue migration has not been applied to the live Supabase project. CI applies it to a disposable PostgreSQL 17 database and exercises trigger enqueue, pending-job coalescing, claim/renew/complete/retry, source-lease fencing and private-role permissions. The actual Supabase staging login and role membership still require separate validation.
- A labelled privacy precision/recall suite, multi-language validation and independent review remain necessary.
- Before public retrieval, add freshness monitoring, active-generation/source-version validation, citation grounding evaluations, no-answer behaviour, prompt-injection tests and full deletion/reconciliation checks.
