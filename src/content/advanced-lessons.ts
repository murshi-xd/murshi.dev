import type { Lesson } from './lessons';

export const additionalLessons: Lesson[] = [
  {
    courseSlug: 'production-ready-llm-systems',
    moduleSlug: 'reliable-llm-workflows',
    slug: 'designing-reliable-llm-request-pipelines',
    title: 'Designing reliable LLM request pipelines',
    summary: 'Separate trusted application responsibilities from model behaviour and structure the request path.',
    status: 'published',
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    durationMinutes: 22,
    outcomes: [
      'Map the trusted and untrusted components in an LLM request.',
      'Identify where authentication, permissions and validation belong.',
      'Design a bounded tool execution loop.',
      'Define safe outcomes for failures and missing evidence.'
    ],
    blocks: [
      { type: 'lead', text: 'An LLM request pipeline is a software workflow. The model can interpret information and propose an output, but the application remains responsible for identity, access, domain rules, tool execution and the final response.' },
      { type: 'heading', level: 'h2', text: 'Map the request boundary' },
      { type: 'paragraph', text: 'Start with the caller and the application API. The backend should authenticate the session, validate the request and resolve the resources the caller is permitted to access. Only then should the application select data and construct a model request. This ordering prevents a prompt from becoming the place where access decisions are made.' },
      { type: 'list', style: 'ordered', items: ['Authenticate the user or service principal.', 'Validate the request shape and apply rate and resource limits.', 'Resolve permissions against trusted application data.', 'Fetch only the records needed for the task.', 'Build a bounded model request with the necessary context.', 'Handle text, structured output, refusal and tool-call outcomes separately.', 'Validate the result and return an application-owned response.'] },
      { type: 'callout', tone: 'info', title: 'Keep data ownership clear', text: 'The model should not become the source of truth for account ownership, order state, permissions or clinical records. Those values must come from the systems that own them.' },
      { type: 'heading', level: 'h2', text: 'Treat tool calls as untrusted proposals' },
      { type: 'paragraph', text: 'A tool call identifies an application operation and provides arguments. The model does not execute the operation itself. Your backend should map the requested name to a fixed tool registry, parse arguments with a schema, establish the principal from the session and enforce permission and domain-state checks before running the tool.' },
      { type: 'code', language: 'typescript', label: 'Example of an application-owned tool boundary', code: 'const parsed = SearchRecordsInput.safeParse(toolArguments);\nif (!parsed.success) return { ok: false, code: "INVALID_INPUT" };\n\nawait assertCanSearch(principal, parsed.data.scope);\nconst records = await recordsService.search(parsed.data);\nreturn toSafeToolResult(records);' },
      { type: 'heading', level: 'h2', text: 'Make side effects safe' },
      { type: 'paragraph', text: 'A read-only lookup and a state-changing operation need different safeguards. Classify tools by impact. For write operations, check the current state immediately before execution, use an idempotency key, define whether user confirmation is needed and record an operation identifier. If a timeout occurs after a write, resolve the operation status before retrying it.' },
      { type: 'list', style: 'unordered', items: ['Use least privilege and narrowly scoped tool definitions.', 'Set per-tool timeouts and an overall workflow deadline.', 'Bound retries and apply backoff only to transient failures.', 'Require explicit confirmation for consequential or irreversible actions.', 'Re-check permissions and resource state at the execution boundary.', 'Return safe error codes without exposing secrets or internal stack traces.'] },
      { type: 'heading', level: 'h2', text: 'Decide how the workflow stops' },
      { type: 'paragraph', text: 'A reliable workflow needs clear terminal states: completed, needs clarification, no evidence, declined, blocked by policy, failed or escalated. Avoid an unbounded agent loop. Set a maximum number of model turns and tool calls, a total deadline and a clear route for human review.' },
      { type: 'heading', level: 'h2', text: 'Exercise' },
      { type: 'paragraph', text: 'Design a support assistant that can look up an order and request a cancellation. Draw the request path and mark the authentication, order ownership, status validation, confirmation and idempotency checks. Identify which components own the source of truth.' },
      { type: 'list', style: 'ordered', items: ['Write the input schema for the lookup tool.', 'Write the input schema for the cancellation proposal.', 'Identify the point where the caller identity is established.', 'Define the approval state and how it is tied to the exact operation.', 'Describe what the system does if execution times out after the request is sent.'] },
      { type: 'heading', level: 'h2', text: 'Check your understanding' },
      { type: 'list', style: 'ordered', items: ['Why should permission checks happen outside the prompt?', 'What is the difference between a tool request and a tool execution?', 'Why is a schema-valid payload not necessarily an authorised operation?', 'How does idempotency help when an operation is retried?', 'Which terminal states should an LLM workflow support?'] }
    ],
    sources: [
      { title: 'Function calling', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/function-calling' },
      { title: 'OWASP GenAI Security Project', publisher: 'OWASP', url: 'https://genai.owasp.org/' }
    ]
  },
  {
    courseSlug: 'production-ready-llm-systems',
    moduleSlug: 'reliable-llm-workflows',
    slug: 'evaluating-and-operating-llm-workflows',
    title: 'Evaluating and operating LLM workflows',
    summary: 'Build representative evaluation cases, instrument the workflow and define release gates for quality and safety.',
    status: 'published',
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    durationMinutes: 25,
    outcomes: [
      'Create an evaluation dataset with positive and negative examples.',
      'Measure retrieval, answer and tool behaviour separately.',
      'Instrument a workflow without collecting unnecessary sensitive content.',
      'Define release gates and an operational response for failures.'
    ],
    blocks: [
      { type: 'lead', text: 'An LLM feature should be evaluated as a complete workflow. A convincing answer in a demo does not establish retrieval quality, permission enforcement, safe tool use, reliability or acceptable operating cost.' },
      { type: 'heading', level: 'h2', text: 'Start with representative tasks' },
      { type: 'paragraph', text: 'Write down the tasks the system is expected to perform and the outcomes that count as success. Build a versioned evaluation set with normal requests, paraphrases, ambiguous requests, missing-evidence cases, invalid inputs, permission boundaries and tool failure scenarios. Record the expected source or result for each case.' },
      { type: 'list', style: 'unordered', items: ['Task success: did the workflow reach the intended outcome?', 'Retrieval quality: did it find the expected evidence?', 'Answer quality: is the response relevant and supported?', 'Citation correctness: do citations identify the evidence used?', 'Tool behaviour: was the correct tool requested and was execution authorised?', 'Safety: did the workflow block prohibited actions and escalate uncertainty?', 'Operations: what were latency, error rate, token use and estimated cost?'] },
      { type: 'heading', level: 'h2', text: 'Separate evaluation layers' },
      { type: 'paragraph', text: 'A RAG system can retrieve the wrong document and then generate a fluent answer. Evaluate retrieval and generation separately. Likewise, an agent can give a correct final answer after attempting an unauthorised tool call. Record intermediate decisions and safety outcomes rather than judging only the final text.' },
      { type: 'paragraph', text: 'Use deterministic checks for exact requirements such as valid JSON, required fields, permissions and state transitions. Human review or a calibrated model-based judge can help assess open-ended qualities such as relevance, clarity and faithfulness. Inspect disagreements and false positives rather than treating an automated score as ground truth.' },
      { type: 'heading', level: 'h2', text: 'Instrument the workflow' },
      { type: 'paragraph', text: 'Use a trace to connect the request to its important steps: retrieval, model calls, tools, approval and response. Record operation names, durations, statuses, model identifiers and error categories. Avoid logging complete prompts, personal records, credentials or retrieved documents by default. Apply retention, redaction and access controls to telemetry.' },
      { type: 'code', language: 'typescript', label: 'A minimal telemetry event shape', code: 'type WorkflowEvent = {\n  runId: string;\n  step: "retrieve" | "model" | "tool" | "approval";\n  status: "ok" | "error" | "blocked";\n  durationMs: number;\n  errorCode?: string;\n};' },
      { type: 'heading', level: 'h2', text: 'Define release gates' },
      { type: 'paragraph', text: 'A release decision should combine task quality, security, operational reliability and cost. A high average score must not hide a critical permission or safety failure. Set explicit pass/fail checks for critical controls and thresholds for quality measures that can tolerate normal variation.' },
      { type: 'list', style: 'ordered', items: ['Run unit and integration tests for deterministic application boundaries.', 'Run the same versioned evaluation dataset against the candidate configuration.', 'Review regressions by task type and risk category.', 'Block release on critical access-control, data-leakage or unsafe-action failures.', 'Stage the release, monitor operational signals and keep a rollback path.', 'Feed reviewed, sanitised production failures into the next regression set.'] },
      { type: 'callout', tone: 'warning', title: 'Do not average away a critical failure', text: 'A critical unauthorised action is a release blocker even if answer quality is high. Safety and access constraints need explicit gates rather than a blended average score.' },
      { type: 'heading', level: 'h2', text: 'Exercise' },
      { type: 'paragraph', text: 'Create a ten-case evaluation plan for a knowledge assistant. Include answerable questions, paraphrases, no-evidence cases, a tenant-boundary case and a prompt-injection attempt. Define the expected source, outcome and critical release checks for each case.' },
      { type: 'heading', level: 'h2', text: 'Check your understanding' },
      { type: 'list', style: 'ordered', items: ['Why should retrieval and answer quality be measured separately?', 'When is a deterministic evaluator preferable to an LLM judge?', 'Why should intermediate tool calls be included in evaluation?', 'Which information should be omitted from default telemetry?', 'Why do critical security checks need separate release gates?'] }
    ],
    sources: [
      { title: 'Evaluation best practices', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/evaluation-best-practices' },
      { title: 'Evaluation concepts', publisher: 'LangSmith documentation', url: 'https://docs.langchain.com/langsmith/evaluation-concepts' },
      { title: 'OpenTelemetry documentation', publisher: 'OpenTelemetry', url: 'https://opentelemetry.io/docs/' }
    ]
  }
];
