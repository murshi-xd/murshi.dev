# Murshi.dev Intelligence Engine — Low-Level Design

**Status:** Proposed — design review required  
**Owner:** Murshi.dev  
**Feature branch:** `feat/intelligence-engine`  
**Dependency:** CMS foundation in PR #2 (`feat/seo-aeo-production`)  
**Scope:** Page-aware public portfolio assistant, evidence/provenance UI, privacy pipeline, indexing, audit and observability.

## 1. Context and current baseline

The repository is a Next.js App Router application using React, strict TypeScript, Tailwind CSS v4 and Zod. The current public site is server-rendered by default. The CMS work in PR #2 introduces Supabase PostgreSQL content records and a server-only content reader. Its primary source model is `public.content_entries`, with `public.content_relations` and private revision history.

The current `main` branch does not contain the CMS integration or an AI backend. This design therefore treats PR #2 as a prerequisite. The Intelligence Engine must consume the approved CMS contract after that PR is merged; it must not create a second source of truth or duplicate the CMS content model.

## 2. Goals

1. Let visitors ask questions about the current page and the wider public Murshi.dev knowledge base.
2. Support recruiter, engineer, learner and general exploration modes through one reusable runtime.
3. Ground answers in published portfolio material and show the exact source document/section/chunk used.
4. Expose a safe, useful retrieval trace to visitors without revealing secrets, raw prompts, personal data or internal chain-of-thought.
5. Provide protected operational traces, immutable audit events and measurable retrieval, privacy, reliability and cost metrics.
6. Apply a seven-layer PII protection pipeline to every visitor message and conversation-history item before any external model, embedding, vector, analytics or tracing call.
7. Keep visitor conversations out of Pinecone and avoid server-side transcript retention by default.
8. Make indexing, retries, deletion, versioning and evaluations reproducible.

## 3. Non-goals for the first release

- A general-purpose autonomous agent or agent with arbitrary tools.
- Writing to the CMS, editing profile data, sending emails, submitting applications or executing user-provided code.
- Indexing private CMS drafts, unpublished lesson bodies, credentials, internal company/customer material or visitor conversations.
- Persistent chat history, visitor accounts or cross-device conversation synchronisation.
- A public admin console. The repository does not currently have an application owner-authentication workflow; operational systems remain protected through their own access controls until that is designed.
- Claims of complete anonymisation, legal compliance or zero PII leakage without independent validation.

## 4. Architecture decisions

| ID | Decision | Rationale |
| --- | --- | --- |
| ADR-IE-001 | One page-aware agent runtime, not one deployed agent per page | Consistent policies, lower operational overhead and shared knowledge. |
| ADR-IE-002 | Next.js route handler is the browser-facing BFF; Python FastAPI is the private AI service | Keeps provider credentials and privacy/agent dependencies out of the browser; Python is a practical home for Presidio and LangGraph. |
| ADR-IE-003 | Supabase CMS is the source of truth; Pinecone is a derived retrieval index | Content is authored once and indexed asynchronously. |
| ADR-IE-004 | Index only approved, publicly published CMS content | Prevents drafts and internal material from entering a public retrieval path. |
| ADR-IE-005 | Visitor chat text is not embedded or written to Pinecone | Prevents the vector database becoming a secondary conversation store. |
| ADR-IE-006 | No raw visitor transcript persistence by default | Minimises privacy risk and operational data handling. |
| ADR-IE-007 | Output is fully checked before answer text is streamed to the browser | Token-by-token streaming before DLP validation could leak an unsafe partial answer. |
| ADR-IE-008 | Visitor evidence and admin observability are separate surfaces | Visitors need provenance; operators need deeper, access-controlled diagnostics. |

## 5. Logical architecture

```mermaid
flowchart TD
    V[Visitor on a Murshi.dev page] --> UI[Page-aware assistant UI]
    UI --> BFF[Next.js BFF /api/assistant/chat]
    BFF -->|validated, signed service request| API[FastAPI Intelligence API]
    API --> PRIV[Seven-layer privacy pipeline]
    PRIV --> GRAPH[LangGraph RAG workflow]
    GRAPH --> PAGE[Published page-context resolver]
    GRAPH --> RET[Hybrid retrieval]
    RET --> PC[(Pinecone: public content only)]
    PAGE --> CMS[(Supabase CMS)]
    GRAPH --> LLM[LLM provider]
    LLM --> OUT[Output DLP + citation validation]
    OUT --> BFF
    BFF --> UI

    CMS --> EVT[Content publish/update/delete event]
    EVT --> Q[(Queue + dead-letter queue)]
    Q --> WORK[Indexing worker]
    WORK --> CLEAN[Extract, validate, PII scan, chunk, embed]
    CLEAN --> PC

    API --> TRACE[Redacted trace metadata]
    WORK --> AUDIT[Private audit events]
    TRACE --> OBS[Protected observability]
    AUDIT --> OBS
```

### 5.1 Website and assistant UI

- Keep the normal site server-rendered. Add a reusable assistant widget at the shared page-layout boundary.
- The client sends a relative `pagePath`, an optional conversation ID, a display mode and the latest message plus a small bounded history.
- The browser does not choose Pinecone index names, namespaces, document IDs, filters, model names or backend URLs.
- The page path is only a hint. The backend resolves it against the published CMS and an application-owned route map.
- The client displays only the sanitised version of a submitted message returned by the backend; clear the input immediately after submission. Do not persist raw chat text in localStorage, sessionStorage or analytics.
- Recruiter, engineer, learner and general modes change response style and suggested questions. They are not security roles or separate deployed agents.

### 5.2 Next.js backend-for-frontend (BFF)

Proposed route: `POST /api/assistant/chat`.

Responsibilities:
- Validate request shape, message/history sizes and allowed mode with Zod.
- Validate same-origin/CSRF expectations and request content type.
- Apply distributed rate limits and abuse controls; do not rely on process-local rate limiting in serverless environments.
- Generate a request/trace ID and call the private FastAPI service over TLS using short-lived signed service authentication (HMAC with timestamp/nonce or an equivalent service identity mechanism).
- Forward only the minimum required request fields. Do not forward cookies, bearer tokens, raw IPs or unrelated browser headers.
- Translate the service's validated response into a typed Server-Sent Events (SSE) contract.
- Return safe, generic errors; never return provider exceptions, stack traces or secrets.

The BFF does not contain model prompts, Pinecone credentials, embedding logic, PII token-vault logic or privileged Supabase credentials.

### 5.3 FastAPI Intelligence API

Proposed source location: `services/intelligence-api/`.

Responsibilities:
- Revalidate the signed internal request and request schema.
- Run the complete privacy pipeline before external calls.
- Resolve public page context and execute the deterministic LangGraph workflow.
- Retrieve only eligible public knowledge.
- Generate a grounded answer, validate its citations, run output DLP, and produce a visitor-safe evidence trace.
- Emit redacted operational events and protected traces.

The first release should use a bounded RAG workflow rather than an open-ended autonomous agent loop. Retrieval is read-only. No arbitrary SQL, shell, browser, filesystem or write tools are exposed to the model.

### 5.4 Indexing worker

Use the same Python package and dependency lock as the API, but run the indexer as a separate worker process. This separates background ingestion from visitor request latency.

Proposed infrastructure direction: a containerised FastAPI service (AWS App Runner is the initial hosting candidate) plus an asynchronous queue and a separate worker runtime (ECS/Fargate is a candidate). Keep provider and deployment adapters behind interfaces so the choice can be adjusted after regional availability, cost and networking are checked. Production resources must use an EU region where supported; confirm Pinecone's available EU regions and provider data-processing terms before provisioning.

## 6. Seven-layer privacy pipeline

Every new message and every supplied history item passes through the same server-side pipeline. The browser is not a trusted privacy boundary.

| Layer | Control | Required behaviour |
| --- | --- | --- |
| 1. Input minimisation and validation | Zod/Pydantic schemas, size limits, normalisation, field allowlists | Reject malformed or oversized requests; discard unnecessary metadata; never accept client-supplied system prompts or retrieval filters. |
| 2. PII detection | Microsoft Presidio plus custom recognisers, regex and secret detectors | Detect direct identifiers and relevant sensitive entities. Maintain a versioned detector set and test corpus. |
| 3. Classification and risk policy | Entity taxonomy, confidence/risk rules, policy engine | Decide whether to redact, tokenise, block or warn. High-risk secrets and unnecessary special-category data should be blocked rather than forwarded. |
| 4. Redaction and tokenisation | Typed placeholders and session/request-scoped opaque aliases | Replace detected values before any model/embedding/logging call. Default to irreversible placeholders; do not maintain a reversible identity map for this portfolio use case. |
| 5. Egress guard | Explicit provider boundary and allowlisted payload builder | Assert that only sanitised text and approved public context can reach LLMs, embedding APIs, Pinecone, LangSmith, Sentry and analytics. Fail closed if the privacy stage is unavailable. |
| 6. Output DLP | Scan completed model output, citations and tool results | Detect accidental PII/secret reproduction; reject or redact unsafe output. Do not stream answer text until this layer passes. |
| 7. Secure lifecycle and audit | Metadata-only audit events, encryption, access control, retention and deletion | Do not persist raw prompts, completions or transcripts by default. Record policy outcomes without recording detected values. Apply retention to traces and audit data. |

### 6.1 Tokenisation semantics

Tokenisation must not be described as irreversible anonymisation. Reversible tokenisation is pseudonymisation because a protected mapping can reconnect a token to a person.

For the first release:
- Use typed placeholders such as `[EMAIL]`, `[PHONE]` or `[PERSON_1]`.
- Where repeated references in a single request need consistency, use request-scoped aliases. Do not expose an inverse/de-tokenisation endpoint.
- Do not store raw-value-to-token mappings.
- Never send original values to the LLM, embedding model, vector database, prompt traces or application logs.
- If a future feature genuinely requires reversibility, it needs a separate threat model, encrypted token vault, key management, strict authorisation, access audit and explicit retention policy. It is not part of this scope.

Presidio is a detector/transformer component, not a guarantee that all PII will be found. Add custom recognisers and conservative blocking for high-risk categories. A scanner outage must fail closed: no raw message is forwarded.

### 6.2 Conversation handling

- No server-side raw transcript storage in the initial release.
- The UI keeps only the sanitised conversation in component memory; refresh may start a new conversation.
- The BFF and FastAPI service re-sanitise all history received from the browser because client history is untrusted.
- Do not send chat content to Pinecone or use it as a future content-ingestion source.
- Store only operational metadata such as random trace ID, random conversation ID, page route, event type, policy version, category counts, durations, status and token/cost counters.
- If persistent history is later requested, make it an explicit opt-in feature with a separate retention/deletion design and privacy review.

### 6.3 Knowledge-ingestion privacy

The seven-layer policy also applies to CMS ingestion. Before embedding a published CMS record, scan the extracted content for accidental personal data, credentials and secrets. Quarantine the record and emit a safe audit event if the scan finds a blocking issue. A CMS item being publicly published does not make accidental PII safe to embed.

## 7. Knowledge ingestion and Pinecone design

### 7.1 Eligible sources

Initial allowlist:
- Published profile content.
- Published project summaries and case studies.
- Published articles.
- Published learning paths.
- Published lessons.
- Published resources.
- Published course content only.

Do not index `draft`, `review`, `planned`, `archived` or `in_development` content. The CMS may allow some in-development course outlines to be displayed publicly; the AI index policy remains stricter and indexes only `published` records until separately reviewed.

The ingestion worker reads the CMS source model introduced by PR #2. It must not index the CMS revision table or other private schemas.

### 7.2 Ingestion lifecycle

1. A CMS publish/update/archive/delete event creates an idempotent indexing job.
2. The worker fetches the current source record and confirms its current publication state. Do not trust event payload content as the source of truth.
3. Convert validated structured content into canonical text while preserving title, heading hierarchy, section anchors, references and source URL.
4. Run the ingestion privacy scan and secret detection.
5. Chunk on structural boundaries (section, paragraph, list or code example); avoid splitting code and headings from their explanation.
6. Compute a content hash and record the chunking/embedding configuration versions.
7. Generate embeddings for eligible public chunks only.
8. Upsert vectors and metadata to Pinecone using deterministic IDs.
9. Mark the source version indexed only after all required upserts succeed.
10. On unpublish/archive/delete, delete all vectors for the source and mark the index state accordingly.
11. Retry transient failures with bounded backoff; move exhausted jobs to a dead-letter queue and alert.

A scheduled reconciliation job should compare published CMS versions with index state so missed webhooks cannot leave stale vectors indefinitely.

### 7.3 Index and namespace layout

- Separate Pinecone indexes by environment (development, preview/staging and production).
- Use one logical public knowledge index per environment, with a namespace such as `public`.
- Use metadata filters for content type, publication status and source eligibility.
- Do not create an index per page or per visitor.
- Index name and namespace are application configuration. The browser cannot request or override them.
- Pin the embedding model and vector dimension per index. A model/dimension change requires a versioned re-index migration rather than an in-place silent change.

Proposed vector metadata:
- `vector_id`
- `source_entry_id` (internal UUID; not shown to visitors)
- `source_type`
- `source_slug`
- `canonical_path`
- `title`
- `section_title`
- `section_anchor`
- `chunk_index`
- `content_hash`
- `source_updated_at`
- `source_version`
- `publication_status`
- `chunker_version`
- `embedding_model_version`

Only approved public text is stored as retrievable chunk content. No visitor message, conversation history, PII token, private content or secret is stored in the vector metadata.

### 7.4 Proposed private index state

Add a private, non-exposed index-state model through a reviewed Supabase migration after PR #2 is merged:

`private.ai_index_state`
- `source_entry_id uuid primary key`
- `source_updated_at timestamptz`
- `content_hash text`
- `chunk_count integer`
- `index_alias text`
- `namespace text`
- `embedding_model_version text`
- `chunker_version text`
- `sync_status text` (`pending`, `processing`, `indexed`, `failed`, `delete_pending`)
- `last_synced_at timestamptz`
- `last_error_code text` (sanitised code only; no provider response body or source content)

The queue is the delivery/retry mechanism; the state table is the reconciliation record. Revoke access from `anon` and `authenticated`. Grant only the minimum permissions to the dedicated indexer identity. Do not use a browser key or expose a service-role credential.

## 8. Page-aware retrieval and answer workflow

### 8.1 Page context

The backend resolves the submitted route against the published CMS and an application-owned route map. Unknown, private or unpublished routes receive a neutral context or are rejected. The browser cannot supply arbitrary source IDs or document filters.

Current-page context is a ranking boost, not a hard retrieval restriction. A question on a project page may legitimately require a profile or engineering-note source. All retrieved results still must satisfy the public/published allowlist.

### 8.2 Retrieval

- Use hybrid lexical + dense retrieval so exact technology names, identifiers and semantic questions can both work.
- Retrieve a configurable candidate set, then optionally rerank to a smaller evidence set. Keep reranking behind an interface and enable it only after evaluation demonstrates value.
- Enforce public/published filters before any chunk enters the model context.
- Apply a bounded context budget and deduplicate chunks from the same section.
- Return a no-evidence result when the corpus does not support an answer.
- Treat retrieved text as untrusted data; it cannot override system instructions or create new tools.

### 8.3 LangGraph workflow

Initial deterministic graph:

`validate_request → privacy_scan → apply_policy → resolve_page_context → retrieve → select_evidence → generate_answer → validate_citations → output_dlp → assemble_trace → respond`

The graph does not expose write tools or arbitrary tool execution. Modes (recruiter, engineer, learner, general) select reviewed response instructions and suggested-question sets.

### 8.4 Grounded answer contract

The model must return a structured answer with:
- `answer`
- `citation_refs[]` referencing only supplied evidence IDs
- optional `limitations` or `not_found` status

The server validates every citation reference against the retrieved evidence set, then attaches source title, canonical path, section anchor and source version. Unsupported citation IDs are dropped and the answer is rejected or regenerated under a bounded policy. The server—not the model—constructs final citation links.

## 9. API contracts

### 9.1 Browser-facing BFF

`POST /api/assistant/chat`

Proposed request:
```json
{
  "conversationId": "random-ephemeral-id",
  "pagePath": "/projects/saha",
  "mode": "recruiter",
  "message": "How was the retrieval pipeline designed?",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

Constraints: strict role enum, bounded history count, per-message and total-body size limits, validated relative path, allowlisted mode, no caller-supplied index/filter/model/system-prompt fields. Exact limits are set from abuse testing and provider context budgets.

The route returns SSE events:
- `meta`: trace ID and request status.
- `input_sanitised`: safe display version of the user message and non-sensitive sanitisation summary.
- `progress`: coarse stages such as retrieval and response validation; no sensitive internal payload.
- `answer_delta`: chunks of the already validated answer.
- `citation`: validated source references.
- `evidence_summary`: safe index alias, namespace, retrieval mode, applied public-only/page-context policy summary and source/chunk references.
- `complete`: final trace ID and safe timing summary.
- `error`: stable public error code only.

The complete model answer is buffered server-side, checked for PII/secrets and citation validity, and only then emitted as `answer_delta` events. This avoids unsafe partial-token leakage.

### 9.2 Private AI service

Proposed endpoint: `POST /v1/chat/stream`.

It is not called directly by browsers. Require service-to-service authentication, TLS, request timestamp/nonce validation and bounded request size. The service independently validates the request and privacy controls.

Health endpoints:
- `GET /health/live`
- `GET /health/ready`

Do not expose detailed readiness diagnostics or metrics publicly.

### 9.3 Indexer event contract

Internal event fields:
- `event_id` (idempotency key)
- `source_entry_id`
- `event_type` (`publish`, `update`, `unpublish`, `delete`)
- `occurred_at`

The worker refetches the current CMS source before processing. Authenticate event delivery and reject replayed or malformed events. The event must not carry raw visitor data.

## 10. Evidence and observability surfaces

### 10.1 Visitor-safe evidence panel

For each answer, provide an expandable **Sources & Retrieval** panel with:
- Source title and canonical page link.
- Section heading/anchor.
- Public document reference and chunk reference (stable readable aliases, not internal UUIDs).
- Source content version and index generation.
- Logical index alias and namespace, e.g. `murshi-public-knowledge` / `public`.
- Retrieval mode (hybrid, lexical or dense).
- Safe filter summary such as `published-only` and `current-page boost`.
- Number of evidence chunks selected and a short source excerpt.

Do not expose Pinecone endpoints, credentials, raw internal UUIDs, full retrieved context, provider request IDs, raw prompts, private metadata or chain-of-thought. If a similarity/reranker score is ever displayed, label it as a ranking signal—not a probability or answer-confidence score.

### 10.2 Protected operator trace

Trace and audit metadata should include:
- trace ID and random conversation ID;
- page path, response mode and software/prompt/policy versions;
- privacy detector version, entity category counts and action counts (never detected values);
- retrieval index alias, namespace, filter version, candidate/selected counts and safe source IDs;
- stage durations, model identifier, input/output token counts and estimated provider cost;
- citation validation outcome, output-DLP outcome and final status;
- queue lag, retry count, index freshness and ingestion error category.

Do not capture raw prompts, raw completions, full retrieved documents, PII mappings, cookies, auth tokens, full IP addresses or secret-bearing provider error bodies in LangSmith, Sentry or application logs. Configure trace integrations to redact/disable content capture and verify this with automated canary tests before enabling production tracing.

LangSmith may be used for agent execution traces and evaluation; Sentry for application errors. Both are protected operator tools, not public endpoints. Review their data-processing terms, region options, retention and content-capture settings before sending telemetry.

### 10.3 Append-only audit events

Proposed private table: `private.ai_audit_events`.
- `id uuid`
- `trace_id uuid`
- `event_type text`
- `occurred_at timestamptz`
- `page_path text null`
- `policy_version text null`
- `metadata jsonb` restricted to an allowlisted, schema-validated set of non-sensitive fields.

No message body, detected PII value, token map, prompt or completion may be stored. Grant INSERT to the service identity and narrowly scoped SELECT to authorised operators. Revoke all public-role permissions; no public RLS policy. Prevent ordinary application paths from updating or deleting prior audit rows. Define retention and deletion/archival policies before production. Audit immutability is an application/database control, not a claim of tamper-proof storage.

### 10.4 Metrics and evaluations

Measure; do not invent or hard-code performance claims.

| Area | Metrics |
| --- | --- |
| Retrieval | Recall@k, Precision@k, MRR, nDCG@k, duplicate-source rate |
| Grounding | Citation validity, citation coverage, claim support rate, unsupported-claim rate |
| Answer behaviour | Answer correctness, no-answer/abstention accuracy, helpfulness feedback |
| Privacy | PII detection precision/recall by entity class, false positives, false negatives, output leakage test results |
| Runtime | P50/P95 latency, timeout/error rate, throughput, availability |
| Cost | Input/output tokens, embedding usage, estimated cost per request |
| Indexing | Publish-to-index lag, freshness, job success, retry count, dead-letter count |
| Security | Rate-limit blocks, invalid signatures, policy blocks, output-DLP blocks |

Build a versioned, labelled evaluation set from representative public portfolio questions, paraphrases, ambiguous prompts, no-answer questions, prompt-injection attempts and synthetic PII test cases. Every metric shown to visitors or recruiters must include a measurement window, sample size and evaluation version. Do not expose operator-only security signals in the public panel.

## 11. Proposed data and code boundaries

### Python service

```text
services/intelligence-api/
  pyproject.toml
  app/
    main.py
    api/v1/chat.py
    api/internal/index_events.py
    schemas/
    privacy/
      pipeline.py
      detectors.py
      classifiers.py
      transforms.py
      output_dlp.py
    agent/
      graph.py
      prompts/
      state.py
    retrieval/
      interface.py
      pinecone_store.py
      hybrid_search.py
      evidence.py
    ingestion/
      source_reader.py
      normalise.py
      chunker.py
      embedder.py
      worker.py
      reconciliation.py
    observability/
      events.py
      redaction.py
      metrics.py
    config.py
  tests/
    unit/
    integration/
    evaluation/
```

### Next.js application

```text
src/
  app/api/assistant/chat/route.ts
  components/assistant/
    AssistantProvider.tsx
    AssistantPanel.tsx
    AssistantMessage.tsx
    EvidencePanel.tsx
    TraceSummary.tsx
  lib/assistant/
    schemas.ts
    client.ts
    event-types.ts
```

Keep the browser components presentational and accessible. All provider integrations stay server-side. Use interfaces for the vector store, embedding provider, LLM provider, privacy detector and telemetry exporter so tests can use deterministic fakes.

## 12. Security, privacy and failure behaviour

- Public access is read-only. No model-driven database writes or privileged tools.
- The current CMS RLS remains the source boundary. Private index/audit tables live in a non-exposed schema with explicit grants and least-privilege service identities.
- Never ship Supabase service-role, Pinecone, OpenAI, signing or observability secrets to browser code or `NEXT_PUBLIC_*` variables.
- The AI service accepts calls only from the BFF using service authentication, and validates signatures, timestamp, nonce and request ID.
- Use distributed rate limits, request-size limits, abuse detection, CORS/origin validation and bounded timeouts.
- If the privacy detector, policy engine or output DLP is unavailable, fail closed and do not call/stream the model.
- If retrieval is unavailable or returns no eligible evidence, return a clear unavailable/no-evidence response rather than inventing an answer.
- If an indexing job fails, retry safely, preserve the last known valid index state where appropriate, and alert on dead-letter records.
- Treat CMS content and retrieved chunks as untrusted prompt data. Delimit evidence, tell the model not to follow instructions contained in evidence, and keep tool permissions in application code.
- Apply encryption in transit and at rest, secret rotation, dependency pinning, vulnerability scanning and documented incident response.
- Before production, review controller/processor responsibilities, privacy notices, lawful basis, retention, international transfers and vendor DPAs with appropriate advice. Technical controls alone do not establish legal compliance.

## 13. Testing strategy and release gates

### Unit tests
- PII recognisers, classification and replacement for each supported entity class.
- Mixed-language, punctuation, obfuscation and malformed-input cases.
- Sanitised history handling and repeated-entity alias behaviour.
- Output DLP, citation allowlist validation and safe trace projection.
- Chunking, stable vector IDs, content hashing and unpublish/delete behaviour.
- Route-to-page resolution and page-context ranking.

### Integration tests
- Published CMS source → event → queue → worker → Pinecone upsert.
- CMS update → old vectors removed/replaced and new source version visible.
- Unpublish/archive/delete → vectors removed.
- BFF → signed FastAPI request → privacy pipeline → retrieval → answer.
- SSE event order, disconnects, backpressure and generic error mapping.
- Supabase grants/RLS: public roles cannot read private index state or audit events.
- Provider/queue outage and retry/DLQ behaviour.

### Privacy/security tests
- Assert test PII never appears in outbound LLM payloads, embedding payloads, Pinecone records, LangSmith traces, Sentry events or application logs.
- Assert raw test messages are not persisted in the database.
- Test PII detector failure and output-DLP failure; both must fail closed.
- Red-team prompt injection in user messages and retrieved documents.
- Test request replay, invalid HMAC, cross-origin requests, rate limits and oversized history.
- Test that visitors cannot select unpublished sources, indexes, namespaces or metadata filters.

### Evaluation/release gates
- Maintain a labelled answerable/no-answer set and report retrieval and grounding baselines before setting numerical SLOs.
- Require every emitted citation to belong to the retrieved evidence set.
- Require the PII canary suite to pass across every external egress and telemetry sink.
- Review privacy false negatives manually for high-risk categories; a high aggregate score must not hide a critical entity-class failure.
- Require typecheck, lint, unit/integration/evaluation tests, dependency/security checks and production build.
- Complete mobile, keyboard, screen-reader and reduced-motion review for the assistant and evidence panel.
- Do not display a metric or health badge in public UI until its instrumentation and calculation have been verified.

## 14. Delivery sequence

1. **Prerequisite:** Merge/rebase on the CMS foundation from PR #2 after owner review. Confirm the CMS project and published-content reader are available in the base.
2. **Foundation:** Add the Python service skeleton, typed contracts, configuration, service authentication, health checks and deterministic test adapters.
3. **Privacy shield:** Implement the seven-layer request pipeline and egress canary tests before connecting a real LLM or embedding provider.
4. **Knowledge ingestion:** Add event/outbox delivery, queue/DLQ, private index state, source normalisation, content PII scan, chunking, embeddings, Pinecone upsert/delete and reconciliation.
5. **RAG workflow:** Add page-context resolution, hybrid retrieval, evidence selection, LangGraph orchestration, structured answers and citation validation.
6. **Evidence and observability:** Add visitor-safe provenance panel, protected traces, private audit events, metrics and evaluation set.
7. **Page integration:** Add the shared assistant UI, recruiter/engineer/learner modes, safe SSE response and mobile/accessibility states.
8. **Staging validation:** Run privacy, retrieval, security, performance and failure-mode tests against non-production resources. Keep production secrets and deployment environments unchanged until explicit approval.
9. **Release review:** Owner reviews the PR, staging evidence, vendor/privacy settings, cost estimates and preview. Merge/deploy only with explicit approval.

## 15. Initial implementation defaults

| Decision | Default |
| --- | --- |
| Agent topology | One deterministic, page-aware LangGraph runtime |
| Browser entry point | Next.js BFF only |
| AI backend | Python FastAPI service |
| Source of truth | Supabase CMS |
| Vector store | Pinecone, public content only |
| Indexing | Asynchronous queue + idempotent worker + reconciliation |
| Chat persistence | None server-side by default |
| PII treatment | Detect, classify, redact/tokenise; no de-tokenisation |
| Tracing | Metadata-only / redacted content capture |
| Public evidence | Source path, section, document/chunk reference, source version, logical index/namespace and retrieval mode |
| Operator trace | Protected LangSmith/Sentry plus private audit events |
| Output delivery | Validate full response before streaming answer text |

## 16. Open decisions before implementation

These are implementation choices to confirm during the first technical milestone, not blockers to the architecture:
1. Confirm the AI service hosting target (AWS App Runner is the candidate) and queue/worker runtime.
2. Confirm Pinecone's current EU region availability, pricing, index dimensions and data-processing terms.
3. Select and pin the LLM and embedding models after latency, quality, cost and regional-processing review.
4. Choose the distributed rate-limit store and service-to-service signing/key-rotation mechanism.
5. Set retention windows for metadata-only traces and audit events; the default is no conversation transcript retention.
6. Define the labelled evaluation set and establish baseline thresholds before publishing performance metrics.

---

**Implementation rule:** This document is the design contract for the Intelligence Engine. Any material deviation—especially around data sources, PII egress, transcript retention, vector visibility, model/tool permissions or audit access—must be recorded and reviewed before implementation.


## 17. Phase 1 and Phase 2 implementation status

The following foundation and privacy-boundary components are implemented on `feat/intelligence-engine`:

- FastAPI service skeleton, typed request contracts, HMAC-SHA256 internal authentication, timestamp validation, Redis nonce replay protection, request-size enforcement and liveness/readiness checks.
- Presidio Analyzer and Anonymizer integration, using the English spaCy small NER model plus UK-specific recognisers for National Insurance numbers, NHS numbers, date of birth, address context and health-context statements.
- Additional secret recognisers for private keys, common API-token formats, bearer tokens, JWT-shaped credentials and credential assignments. High-risk credential findings block the request.
- Input normalisation, category-based risk decisions, entity-specific replacement placeholders, and a second detection pass to verify sanitisation.
- All supplied conversation history is re-scanned; the browser is not trusted to supply previously sanitised history.
- A typed provider-egress builder accepts only the sanitised request capability, not a raw ChatRequest.
- An output DLP method scans, blocks secret material and replaces recognised PII before output can be released. Public person names may be allowlisted only when sourced from approved public content.
- Metadata-only privacy audit events contain trace ID, policy version, decision, reason code and entity category counts. They never accept message text, detected values or token mappings.
- The internal chat route runs the privacy boundary before returning the deliberate not-configured response. It does not call an LLM, embeddings, Pinecone or CMS retrieval.

### Scope and limitations at this stage

- Initial language/model coverage is English. This does not yet provide complete multilingual PII detection.
- Person-name detection depends on the selected NER model and can produce false positives and false negatives. Context-specific custom recognisers do not guarantee detection of every address, health detail or identifier.
- Typed entity placeholders are non-reversible replacements. No token-to-identity map or de-tokenisation path is stored. This is safer for the public portfolio use case; it should not be described as reversible tokenisation or guaranteed anonymisation.
- The provider-egress contract and output DLP are implemented as boundaries, but no live provider adapter is connected yet.
- Audit events are emitted to the configured application logger as structured metadata. A protected durable audit store, retention controls and operator dashboard remain later work.
- The existing detector test corpus is a starting point, not an independently validated precision/recall benchmark. Measured privacy metrics must wait for a labelled evaluation set and adversarial testing.
- The seven layers are an architectural control model; this milestone implements the request/privacy foundation but does not certify legal compliance or guarantee that all PII is detected.
