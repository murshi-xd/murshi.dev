# Intelligence Engine — public content ingestion

## Scope

This milestone adds the ingestion boundary for the Murshi.dev public knowledge index. Supabase remains the editorial source of truth. Pinecone is a derived index, not an authoring database.

Only records whose current CMS status is exactly published may be indexed. The worker re-fetches each entry by UUID from the published Supabase REST projection; event payloads are pointers and are never treated as source content. The CMS revision table, drafts, review records, archived content, in-development course outlines, private fields and visitor conversations are excluded.

## Event lifecycle

A database trigger writes a pointer-only event to the private outbox when a CMS row is inserted, changed or deleted. The outbox contains an event UUID, source entry UUID, operation, attempt/lease metadata and a safe error code. It never contains title, content JSON, source text, PII, prompt data or embeddings.

Workers claim jobs with row locking and skip-locked semantics. Each claim receives a fencing token and lease. Completion and retry operations require the current token, so an expired worker cannot acknowledge a job after another worker has reclaimed it. Retries are bounded and exhausted jobs enter a dead-letter state.

A second, per-source lease serialises different events for the same CMS record. The worker renews its lease while processing and state writes require the current lease token. This prevents an older job from committing index state over a newer job. The vector adapter must implement source-filter deletion and obsolete-version cleanup; this also removes orphan vectors left by a process interruption after upsert but before state persistence.

The migration creates private tables and service-role-only SQL functions. It does not expose the private schema to anonymous or authenticated website clients. Review and apply the migration through the normal migration process; it has not been applied to a live database by this code change.

## Processing contract

1. Fetch the current record from the published CMS endpoint using the publishable key and the existing RLS policy.
2. Validate the narrow CMS projection and reject unknown fields or oversized content.
3. Convert structured content to deterministic text, omitting internal metadata and known sensitive field names.
4. Run the existing output-DLP/privacy boundary over the complete canonical document. PII is replaced before embedding. Secret findings quarantine the record and remove its prior vectors. Privacy-service failures are retryable and fail closed.
5. Split text on section and paragraph boundaries with a versioned chunking policy and bounded overlap.
6. Generate embeddings through an injected provider interface. The worker validates result count, dimensions and finite numeric values.
7. Upsert deterministic versioned vector IDs before deleting obsolete IDs. A failed upsert preserves the previous version; retries repeat the same IDs. The vector adapter also removes obsolete source versions and supports source-wide deletion for unpublish/archive/delete.
8. Persist source version, lifecycle status and current vector IDs in private index state using the active source lease token.

A content hash is computed from the sanitised text, privacy/chunking policy versions and the explicit embedding model version. Changing embedding models therefore forces a full re-embedding even when the CMS content is unchanged. No raw content hash is logged. A repeated event for unchanged content is a no-op for embedding/upsert, but the current content is privacy-scanned again and orphan-version cleanup still runs. Updates create new vector IDs and remove old IDs after successful upsert. Unpublish, archive and delete remove previously indexed vectors.

## Source routes and provenance

The canonical path resolver maps CMS types to existing website routes:

- Article: /blog/{slug}
- Course: /courses/{slug}
- Lesson: /courses/{courseSlug}/lessons/{slug}
- Project: /projects/{slug}
- Learning path: /learn
- Resource: /resources
- Profile: /author/{slug}

The lesson resolver requires a valid courseSlug from the structured lesson content. The worker stores only safe provenance metadata plus sanitised chunk text in vector metadata.

## Deployment boundary

This change adds tested interfaces and deterministic worker logic; it does not connect live embedding or Pinecone credentials, start a worker process, alter production secrets, or apply the database migration. The production queue consumer, connection pooling, Pinecone adapter, embedding model selection, index dimension/metric, regional data-processing review, retries/alerts and reconciliation schedule are deployment decisions for a non-production environment. The embedding and vector interfaces must remain server-side and use least-privilege credentials.

Before staging, provision a dedicated vector index with the exact embedding dimension/metric, choose and pin a supported embedding model, configure the private worker connection, verify Supabase RLS as anon and service identities, run PII canaries against every egress path, and test outbox lease expiry, dead-letter handling, deletion and a full reconciliation run.
