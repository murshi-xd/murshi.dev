# Murshi.dev Intelligence Engine — Read-only retrieval

**Status:** Implemented behind an internal-only API route; staging validation required  
**Branch:** feat/intelligence-engine  
**Source of truth:** Supabase CMS published records  
**Derived index:** Pinecone namespace public

## Request boundary

The Next.js BFF is expected to call the private FastAPI service. The route is POST /v1/retrieve, authenticated using the existing method/path/timestamp/nonce/body-bound HMAC scheme. Browser traffic must never call this service directly.

The request accepts only a query and a bounded result count. It does not accept an index name, namespace, vector filter, model name, source ID, role, system prompt, raw history, or provider configuration. The API applies the same seven-layer input privacy pipeline used by the chat boundary. The retrieval service accepts only the resulting SanitizedChatRequest capability. Raw query text is never returned, embedded, persisted, or logged by the retrieval implementation.

The visitor chat generation route remains disabled. Retrieval returns evidence and no-answer status only.

## Candidate retrieval and ranking

1. Embed the sanitised query using the same approved Titan Text Embeddings V2 model, dimensions and normalisation configuration used for document indexing.
2. Query Pinecone with a server-fixed public namespace, metadata enabled and vector values disabled. Candidate count is capped at 50.
3. Validate vector IDs, scores and the expected metadata shape. Metadata values are treated as untrusted provider data.
4. Apply a provisional minimum cosine similarity threshold (default 0.35).
5. BM25-rerank the returned dense candidate set and combine dense and lexical ranks using reciprocal-rank fusion.
6. Revalidate source and chunk provenance before creating visitor evidence.

This is dense recall plus lexical reranking, not independent hybrid recall. A lexical-only match outside the dense candidate set cannot be found. Full sparse/dense retrieval is intentionally deferred until the physical Pinecone index metric/configuration and offline quality evaluation have been approved.

## Current-source validation

For each unique candidate source, the service reads the active index-state row using a dedicated retrieval database principal and re-fetches the CMS record through the existing publishable-key + public-RLS + status=published reader.

The service then:
- rejects missing, non-published, excluded, quarantined or deleted records;
- deterministically normalises the current CMS record;
- runs the current output-DLP scanner and fails closed on scanner/audit failure;
- recomputes the same source-version SHA-256 material as the worker (sanitised text, privacy policy version, chunking version and embedding model version);
- requires that hash to match both index state and vector metadata;
- recreates the section-aware chunks and verifies the exact chunk text, heading, title, route, slug and content type.

Thus a vector that remains visible during Pinecone eventual consistency cannot be cited after a publication change, content change, route change, privacy-policy change, chunker change or embedding-model change. A CMS or database timeout aborts retrieval instead of returning a partially verified set.

## Database principal

Migration 20261229103000_intelligence_retrieval_read_role.sql creates murshi_ai_retriever as a NOLOGIN role. Its RLS policy permits SELECT from private.ai_index_state only. Column-level grants expose only source_entry_id, source_version, status and updated_at. It cannot read the outbox, vector_ids or lease fields and cannot write index state. A separately managed login must be made a member of this role and supplied as RETRIEVAL_DATABASE_URL.

The role does not replace or weaken the murshi_ai_indexer role. No service-role or database-owner credential is used by request-time retrieval.

## Evidence and trace contract

Each evidence item carries:
- stable opaque citation reference;
- current published title, content type, slug and canonical public path;
- heading and chunk ordinal;
- bounded sanitised excerpt;
- dense score, optional lexical rank and RRF score;
- short source-version fingerprint and CMS updated timestamp.

The visitor-safe trace carries a logical index alias, fixed namespace, retrieval strategy, model/policy version and candidate/rejection/evidence counts. It deliberately excludes the physical Pinecone host, raw query, private database identifiers, queue/lease data and full source-version hashes.

No-answer reasons distinguish no vector candidates, low relevance, and candidates with no current published source. The threshold is not a calibrated probability. Before enabling a public UI, build labelled query/evidence relevance sets, calibrate thresholds, measure Recall@k/MRR/nDCG and stale-citation rejection, and complete multilingual/privacy/prompt-injection evaluations.

## Operational gates before staging or public launch

- Apply both SQL migrations only through the controlled staging migration workflow; the CI database is disposable and is not the connected project.
- Provision a distinct login as a member of murshi_ai_retriever; test TLS, RLS and column grants using that login.
- Confirm the existing Pinecone index dimension, metric, region, namespace and provider data-processing terms.
- Validate query/document embedding consistency and the 0.35 provisional relevance threshold with labelled evaluation data.
- Run a staging canary for published-to-draft, update, route rename, privacy-policy change, deletion and retry/eventual-consistency cases.
- Record retrieval latency, provider errors, no-answer rate, Recall@k, MRR/nDCG, stale rejection rate, privacy blocks and evidence coverage. Do not log query text or chunk bodies.
- Keep /v1/chat and the public assistant UI disabled until answer generation, citation enforcement, output DLP, abuse controls, BFF rate limiting and independent privacy/security review are complete.
