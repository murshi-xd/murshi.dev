# Intelligence Engine — public content ingestion

## Scope

This milestone adds the ingestion boundary for the Murshi.dev public knowledge index. Supabase remains the editorial source of truth. Pinecone is a derived retrieval index, not an authoring database.

Only records whose current CMS status is exactly `published` may be indexed. The worker re-fetches each entry by UUID from the published Supabase REST projection; event payloads are pointers and are never treated as source content. The CMS revision table, drafts, review records, archived content, in-development course outlines, private fields and visitor conversations are excluded.

## Event lifecycle

A database trigger writes a pointer-only event to the private outbox when a CMS row is inserted, changed or deleted. The outbox contains the source entry UUID, operation, attempt/lease metadata and a safe error code. It never contains a title, content JSON, source text, PII, prompt data, embeddings or a content-derived hash.

A partial unique index coalesces rapid edits into one pending job per source record. This is safe because the worker re-fetches the current source record rather than trusting event snapshots. A change arriving while an earlier job is processing can enqueue one pending follow-up job. Repeated events for unchanged content do not trigger duplicate embedding writes.

Workers claim jobs with row locking and skip-locked semantics. Each claim receives a fencing token and a renewable lease. Completion and retry operations require the current token and an unexpired lease, so a stale worker cannot acknowledge work after another consumer has reclaimed it. Retries are bounded with exponential backoff and jitter; exhausted jobs move to the dead-letter state.

A second, per-source lease serialises distinct events for the same CMS record. State writes require the source lease token. The vector adapter removes obsolete source versions and supports source-wide deletion for unpublish/archive/delete. This also allows reconciliation to remove orphan vectors left by a process interrupted after upsert but before state persistence.

The migration creates private tables, a NOLOGIN `murshi_ai_indexer` permission role and SECURITY INVOKER functions. A separate database login must be provisioned in the deployment secret manager and granted membership to this role. The worker executes `SET ROLE murshi_ai_indexer` on every pool connection. The role has no superuser, create-role, create-database or RLS-bypass privileges. Anonymous and authenticated website roles have no access to the private tables or queue functions. `service_role` can enqueue pointer-only jobs through its limited insert privilege; it cannot claim or inspect queue contents.

The migration has not been applied to the live Supabase project by this code change.

## Processing contract

1. Claim a bounded batch of outbox jobs.
2. Fetch the current record from the published CMS endpoint using the publishable key and the existing public RLS policy.
3. Validate the narrow CMS projection; reject unknown fields and oversized content.
4. Convert structured content to deterministic text, omitting internal metadata and known sensitive field names.
5. Run output-DLP/privacy over the canonical document. PII is redacted before embedding. Secret findings quarantine the record and remove existing vectors. Privacy-control failures are retryable and fail closed.
6. Split text on section and paragraph boundaries with a versioned chunking policy and bounded overlap.
7. Generate embeddings using Titan Text Embeddings V2 through the AWS SDK default credential chain. The configured model identity, dimension and normalisation mode form part of the source version.
8. Upsert deterministic vector IDs into the fixed `public` namespace, then delete obsolete versions. A failed upsert preserves the previous known-good vectors. The adapter uses the index host returned by Pinecone's describe-index control-plane API; no host is derived or guessed.
9. Persist index state under the current source lease and acknowledge the outbox job only if its job claim is still valid.
10. Unpublish/archive/delete removes all vectors for the source ID and records the non-indexed state.

The source version hashes only sanitised text and the privacy/chunking/embedding model version strings. It is not emitted to application logs, traces or the outbox. A repeated event still runs the privacy check and orphan-version cleanup, but skips embeddings/upserts when content and model versions are unchanged.

## Provider configuration

The initial embedding adapter uses `amazon.titan-embed-text-v2:0` in AWS `eu-west-2` by default with a 1024-dimensional normalised vector. The model supports 256, 512 and 1024 dimensions. The Pinecone index must be created with the exact same dimension and cosine metric. AWS credentials should come from an ECS/App Runner task role, not long-lived access keys.

The Pinecone adapter calls the data-plane REST API using the documented `2026-10` API version, uses the exact host returned for the index, batches upserts conservatively, retries transient failures with bounded jitter, and always selects the fixed `public` namespace. The index host and API key are runtime secrets/configuration. The adapter never creates an index.

Pinecone is eventually consistent: successful write/delete responses do not guarantee that a subsequent query immediately reflects the new state. Retrieval must validate active source versions and publication state before showing an answer or citation. Do not treat delete acknowledgement as proof of immediate erasure.

## Source routes and provenance

The canonical path resolver maps CMS types to existing website routes:

- Article: /blog/{slug}
- Course: /courses/{slug}
- Lesson: /courses/{courseSlug}/lessons/{slug}
- Project: /projects/{slug}
- Learning path: /learn
- Resource: /resources
- Profile: /author/{slug}

The lesson resolver requires a valid `courseSlug` in the structured lesson content. Each vector metadata record includes safe provenance fields, the canonical path and sanitised chunk text.

## Deployment boundary

The repository contains provider adapters and an executable worker entrypoint, but this branch does not provision cloud resources, apply database migrations, create a vector index, configure secrets or start a live worker. Before staging:

- Apply the reviewed Supabase migration to a development/staging database, inspect role grants/RLS and verify the `murshi_ai_indexer` login can only assume the restricted role.
- Create the Pinecone index in an approved region with the configured dimension and cosine metric; capture the exact host from the describe response.
- Configure the ECS/App Runner task role for `bedrock:InvokeModel` only on the approved embedding model ARN.
- Configure secret-manager values for the DB login URL, Supabase publishable key and Pinecone API key.
- Run ingestion canaries with synthetic PII/credentials and verify no raw sensitive data reaches Bedrock, Pinecone, logs or traces.
- Test claim expiry, source lease fencing, retry/DLQ, update/unpublish/delete, interrupted upserts and reconciliation.
- Record model latency, token/input limits, batch throughput, cost and vector freshness before setting SLOs.

No live AWS, Supabase or Pinecone resources are changed by this implementation.
