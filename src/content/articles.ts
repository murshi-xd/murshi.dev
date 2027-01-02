import { z } from 'zod';

const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lead'), text: z.string().min(1) }),
  z.object({ type: z.literal('heading'), id: z.string().min(1), text: z.string().min(1) }),
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({ type: z.literal('list'), style: z.enum(['ordered', 'unordered']), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal('code'), language: z.enum(['typescript', 'python', 'json']), label: z.string().min(1), code: z.string().min(1) }),
  z.object({ type: z.literal('callout'), tone: z.enum(['info', 'warning']), title: z.string().min(1), text: z.string().min(1) }),
]);

export const articleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  description: z.string().min(1),
  answer: z.string().min(1),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  publishedAt: z.string().min(10),
  updatedAt: z.string().min(10),
  status: z.enum(['draft', 'published']),
  sections: z.array(blockSchema).min(3),
  faqs: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).default([]),
  sources: z.array(z.object({ title: z.string().min(1), publisher: z.string().min(1), url: z.string().url(), note: z.string().min(1).max(160).optional() })).min(1),
  relatedLinks: z.array(z.object({ label: z.string().min(1), href: z.string().startsWith('/') })).default([]),
});

export type Article = z.infer<typeof articleSchema>;
export type ArticleBlock = z.infer<typeof blockSchema>;

export const articles: Article[] = z.array(articleSchema).parse([
  {
    slug: 'reliable-llm-application-architecture',
    title: 'How to Design a Reliable LLM Application',
    description: 'A practical architecture for LLM-powered software, covering request boundaries, context, validation, tools, permissions, evaluation and operations.',
    answer: 'A reliable LLM application treats the model as one component inside a controlled software system. The application owns identity, permissions, data access, validation, tool execution, failure handling, evaluation and observability.',
    category: 'Applied AI Engineering',
    tags: ['LLM engineering', 'AI architecture', 'tool calling', 'application security'],
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    status: 'draft',
    sections: [
      { type: 'lead', text: 'The model is not the application. A production LLM feature is a software workflow that prepares information, applies policy, calls a model, validates the result and decides what the system is allowed to do next.' },
      { type: 'heading', id: 'system-boundaries', text: 'Start with system boundaries' },
      { type: 'paragraph', text: 'Map the user interface, API, identity provider, domain services, data stores, model provider, retrieval layer, tools and telemetry. Assign each responsibility to a component. The backend should establish who is making the request, what resources that person may access and which operations are available. The model should not be asked to recreate those controls in natural language.' },
      { type: 'paragraph', text: 'Keep trusted application state separate from user-provided text and model-generated content. Treat prompts, retrieved documents and model output as untrusted data when they cross application boundaries. Validate them before using them in database queries, HTML, downstream APIs or business operations.' },
      { type: 'heading', id: 'request-path', text: 'Design the request path explicitly' },
      { type: 'list', style: 'ordered', items: ['Authenticate the caller and validate the incoming request.', 'Resolve permissions against trusted application data.', 'Retrieve only records and context required for this task.', 'Construct a bounded model request with clear instructions and structured inputs.', 'Handle model text, structured output, refusals and tool requests as distinct outcomes.', 'Validate results before displaying them or passing them to another service.', 'Record operational metadata and return an application-owned response.'] },
      { type: 'heading', id: 'bounded-tools', text: 'Keep tools bounded and application-owned' },
      { type: 'paragraph', text: 'Tool calling allows a model to request an operation that the application has explicitly exposed. It does not grant the model authority to execute arbitrary code. Resolve tool names from a fixed registry, parse arguments against a schema, establish the caller identity from the session and enforce resource-level permissions in the service that performs the operation.' },
      { type: 'code', language: 'typescript', label: 'Validate an untrusted tool payload', code: 'const parsed = UpdateProfileInput.safeParse(toolArguments);\n\nif (!parsed.success) {\n  return { ok: false, code: "INVALID_ARGUMENTS" };\n}\n\nawait assertCanUpdateProfile(principal, parsed.data.profileId);\nreturn updateProfile(parsed.data);' },
      { type: 'callout', tone: 'warning', title: 'A valid schema is not authorisation', text: 'A payload can be structurally valid and still request an operation the caller is not allowed to perform. Keep identity, permission and domain-state checks in trusted application code.' },
      { type: 'heading', id: 'failure-behaviour', text: 'Make failure behaviour explicit' },
      { type: 'paragraph', text: 'Model APIs and downstream tools can time out, return errors, produce incomplete output or become unavailable. Define bounded retries, request deadlines, idempotency for side effects, fallbacks and user-facing failure states. Do not retry a write operation blindly when the first attempt may already have succeeded.' },
      { type: 'list', style: 'unordered', items: ['Set an overall deadline and per-operation timeout.', 'Retry only transient failures and use bounded backoff.', 'Use idempotency keys for operations that change external state.', 'Return a no-evidence outcome instead of inventing an answer.', 'Escalate consequential or ambiguous decisions to a human where the workflow requires it.'] },
      { type: 'heading', id: 'evaluation', text: 'Evaluate the whole workflow' },
      { type: 'paragraph', text: 'A model benchmark alone cannot tell you whether the product is reliable. Evaluate representative requests, retrieval relevance, citation support, output validity, tool selection, permission enforcement, latency, cost and failure recovery. Include negative cases where the correct behaviour is to refuse, ask for clarification or return no result.' },
      { type: 'heading', id: 'operations', text: 'Operate with observability and data minimisation' },
      { type: 'paragraph', text: 'Trace the main stages of a request: validation, retrieval, model calls, tool execution, approval and response delivery. Record useful metadata such as durations, statuses, model identifiers and error categories. Avoid collecting raw prompts, personal data, credentials or full retrieved documents by default. Apply retention and access controls to traces just as carefully as to application databases.' },
      { type: 'callout', tone: 'info', title: 'A practical release rule', text: 'Release an LLM feature only when its expected behaviour, permissions, failure paths and evaluation criteria are documented and tested. A fluent demonstration is not evidence that the complete workflow is dependable.' }
    ],
    faqs: [
      { question: 'What makes an LLM application production-ready?', answer: 'It has explicit identity and permission checks, validated inputs and outputs, bounded tool execution, failure handling, privacy controls, evaluation coverage and operational monitoring.' },
      { question: 'Should the model control database permissions?', answer: 'No. Permissions should be enforced by trusted backend services using the authenticated principal and the target resource. Prompts are not an access-control boundary.' },
      { question: 'Do all LLM applications need agents?', answer: 'No. A deterministic workflow with one or more model calls is often easier to test and operate. Add model-driven routing or agent loops only when they solve a demonstrated problem.' }
    ],
    sources: [
      { title: 'Function calling', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/function-calling' },
      { title: 'Evaluation best practices', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/evaluation-best-practices' },
      { title: 'OWASP GenAI Security Project', publisher: 'OWASP', url: 'https://genai.owasp.org/' }
    ],
    relatedLinks: [{ label: 'AI Engineering Foundations', href: '/learn' }, { label: 'FitTalk project case study', href: '/projects/fittalk' }]
  },
  {
    slug: 'rag-architecture-ingestion-retrieval-evaluation',
    title: 'RAG Architecture: From Ingestion to Retrieval Evaluation',
    description: 'Understand the retrieval-augmented generation pipeline: document preparation, chunking, embeddings, search, reranking, grounding and evaluation.',
    answer: 'A RAG system prepares and indexes approved source material, retrieves relevant evidence for each query, applies permission filters and supplies selected passages to a model to generate an answer. Its quality depends on ingestion, retrieval, evidence selection and generation together.',
    category: 'Applied AI Engineering',
    tags: ['RAG', 'retrieval', 'embeddings', 'vector search', 'evaluation'],
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    status: 'draft',
    sections: [
      { type: 'lead', text: 'Retrieval-augmented generation connects a language model to an external knowledge source at request time. It can make answers more specific and easier to trace, but it does not guarantee that the right evidence will be found or interpreted correctly.' },
      { type: 'heading', id: 'two-pipelines', text: 'Separate ingestion from the query path' },
      { type: 'paragraph', text: 'A useful RAG architecture has two cooperating pipelines. Ingestion prepares the searchable corpus when source material is created or updated. The query pipeline retrieves candidate evidence for an individual request. Keeping them separate makes source processing, index updates and query-time behaviour easier to test independently.' },
      { type: 'list', style: 'ordered', items: ['Collect sources from approved systems and preserve provenance.', 'Extract text and structure, including headings, tables and locations where relevant.', 'Normalise content and handle duplicates, empty records and unsupported formats.', 'Split documents into retrieval units while preserving useful context and metadata.', 'Generate embeddings and store vectors with source identifiers and access metadata.', 'Track updates and deletions so the index reflects the approved source set.'] },
      { type: 'heading', id: 'chunking', text: 'Choose chunking based on the evidence users need' },
      { type: 'paragraph', text: 'Chunk size is a retrieval design choice, not a universal constant. Very large chunks can combine unrelated topics and consume more context. Very small chunks can lose the surrounding conditions needed to interpret a statement. Structure-aware splitting can preserve headings, paragraphs or records, while parent-child retrieval can search small units and return a larger section for context.' },
      { type: 'paragraph', text: 'Retain the original source ID, version, section or page and other metadata needed to reconstruct the evidence. Version the chunking and embedding configuration so the index can be reproduced and evaluated after changes.' },
      { type: 'heading', id: 'retrieval-and-permissions', text: 'Retrieve candidates and enforce access filters' },
      { type: 'paragraph', text: 'At query time, represent the question using a compatible retrieval configuration. Search using semantic, lexical or hybrid retrieval. Apply tenant, user, document-status and other permission filters before retrieved content is passed to the model. A prompt asking the model to ignore unauthorised material is not a substitute for access control.' },
      { type: 'list', style: 'unordered', items: ['Lexical search is useful for identifiers, exact phrases, rare terms and codes.', 'Dense semantic retrieval can find related concepts when wording differs.', 'Hybrid retrieval combines lexical and semantic signals.', 'Reranking can refine a candidate set using both the query and each passage.', 'Metadata filters enforce eligibility and permissions, not just relevance.'] },
      { type: 'heading', id: 'grounded-answers', text: 'Ground answers in traceable evidence' },
      { type: 'paragraph', text: 'Pass the model a focused set of source passages with identifiers and location metadata. Ask it to distinguish supported facts from missing evidence. The application should verify that returned citations refer to retrieved sources and that those sources support the nearby claim. If evidence is absent or conflicting, the system should say so or route the request for review.' },
      { type: 'code', language: 'typescript', label: 'Provider-neutral retrieval and answer flow', code: 'const candidates = await retrieve({ query, filters: authorisedFilters });\nconst ranked = await rerank(query, candidates);\nconst evidence = selectWithinContextBudget(ranked);\n\nif (evidence.length === 0) return { status: "no-evidence" };\n\nconst draft = await generateAnswer({ query, evidence });\nreturn validateCitations(draft, evidence);' },
      { type: 'heading', id: 'evaluation', text: 'Evaluate retrieval separately from generation' },
      { type: 'paragraph', text: 'Create a labelled query set containing answerable questions, paraphrases, ambiguous questions and questions with no answer in the corpus. Record expected source IDs and facts. Measure retrieval quality independently from generated answers so a weak retriever is not hidden by a model that already knows the answer.' },
      { type: 'list', style: 'unordered', items: ['Precision at k: how many of the top-k retrieved results are relevant.', 'Recall at k: how many known relevant results appear in the top-k.', 'Mean reciprocal rank: how highly the first relevant result appears.', 'Faithfulness: whether answer claims are supported by supplied evidence.', 'Citation correctness: whether citations identify the correct supporting source.', 'No-answer behaviour: whether the system avoids guessing when evidence is missing.'] },
      { type: 'callout', tone: 'warning', title: 'A similarity score is not a probability', text: 'Vector similarity is a ranking signal under a particular model and metric. It does not prove that a passage is relevant, current, correct or sufficient to answer the question.' }
    ],
    faqs: [
      { question: 'Does RAG train or update a language model?', answer: 'No. In a typical RAG workflow, an application retrieves external material and includes it in the model request. The model weights are not updated by that retrieval step.' },
      { question: 'What is the best chunk size for RAG?', answer: 'There is no universal best size. Evaluate alternatives using representative queries, preserve source context and choose the configuration that supports your corpus and tasks.' },
      { question: 'Why evaluate retrieval and answer generation separately?', answer: 'Separate evaluation helps identify whether a failure came from missing or poorly ranked evidence, or from the model producing an unsupported answer despite receiving useful evidence.' }
    ],
    sources: [
      { title: 'Retrieval', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/retrieval' },
      { title: 'File search', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/tools-file-search' },
      { title: 'Evaluation concepts', publisher: 'LangSmith documentation', url: 'https://docs.langchain.com/langsmith/evaluation-concepts' }
    ],
    relatedLinks: [{ label: 'AI Engineering Foundations', href: '/learn' }, { label: 'FitTalk project case study', href: '/projects/fittalk' }]
  },
  {
    slug: 'human-in-the-loop-ai-tool-workflows',
    title: 'Human-in-the-Loop AI: Designing Safe Tool Workflows',
    description: 'Design human approval into AI-powered workflows by separating model proposals, application permissions, consequential actions and audit trails.',
    answer: 'Human-in-the-loop AI uses people to review, approve, correct or take over decisions at defined points in a workflow. The application should make approval requirements explicit, preserve the context needed for review and enforce the decision in trusted code before an action executes.',
    category: 'Healthcare AI Engineering',
    tags: ['human-in-the-loop', 'AI safety', 'tool calling', 'workflow design', 'governance'],
    publishedAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    status: 'draft',
    sections: [
      { type: 'lead', text: 'Human oversight is most useful when it is a deliberate part of system design. Adding an approval button after an autonomous workflow has already acted does not create meaningful control.' },
      { type: 'heading', id: 'decision-boundary', text: 'Define the decision boundary' },
      { type: 'paragraph', text: 'Identify which steps are routine, reversible and suitable for automation, and which require a person. A workflow may let a model summarise information or suggest a next step while keeping clinical, financial, legal or otherwise consequential decisions with an authorised professional.' },
      { type: 'paragraph', text: 'Document the boundary in terms of actions and authority. Specify what the model may recommend, what the application may perform automatically, who can approve an action and when the workflow must stop or escalate.' },
      { type: 'heading', id: 'approval-state', text: 'Build an explicit approval state' },
      { type: 'list', style: 'ordered', items: ['Prepare the proposed action and supporting evidence.', 'Validate the proposal and check that it is eligible for review.', 'Create an approval request with a stable operation ID and context.', 'Show the proposal, evidence, limitations and consequences to an authorised reviewer.', 'Capture approve, reject or request-changes using an authenticated session.', 'Re-check permissions and current state before execution.', 'Record the decision, reviewer, timestamp and execution outcome.'] },
      { type: 'paragraph', text: 'Bind the approval decision to the exact action and version that was reviewed. If the underlying record changes while approval is pending, invalidate the approval or require a fresh review. Do not let a model alter the operation after a human has approved it.' },
      { type: 'heading', id: 'useful-review', text: 'Give reviewers enough information to decide' },
      { type: 'paragraph', text: 'A review screen should not ask someone to approve an opaque model output. Show the requested action, relevant source material, uncertainty or missing information, validation results and the effect of approval. Make the difference between source facts, model-generated interpretation and system-derived data visible.' },
      { type: 'heading', id: 'backend-enforcement', text: 'Enforce approval in the backend' },
      { type: 'paragraph', text: 'The user interface is not a security boundary. The execution endpoint must verify the approval record, authenticated reviewer, permission, operation identity, expiry and current domain state immediately before performing the action.' },
      { type: 'code', language: 'typescript', label: 'Simplified approval verification', code: 'const approval = await approvals.get(approvalId);\nassertApprovalMatches(approval, requestedOperation);\nawait assertCanApprove(reviewer, approval);\nawait assertOperationStillValid(requestedOperation);\n\nif (approval.status !== "approved" || approval.expiresAt < now) {\n  throw new Error("APPROVAL_NOT_VALID");\n}\n\nreturn executeWithIdempotencyKey(requestedOperation, approval.id);' },
      { type: 'heading', id: 'measure-oversight', text: 'Measure the quality of oversight' },
      { type: 'paragraph', text: 'Track approval, rejection, edit and escalation rates, review time, expired approvals and downstream validation blocks. These are operational signals, not a score of reviewer quality. Review samples and incidents with the appropriate domain experts. Human review can become a bottleneck or a rubber stamp if reviewers lack time, context or authority.' },
      { type: 'callout', tone: 'warning', title: 'Approval is not a substitute for validation', text: 'A human may approve an action based on the information shown, but the backend must still enforce permissions, current-state constraints and technical invariants at execution time.' }
    ],
    faqs: [
      { question: 'When should an AI workflow require human approval?', answer: 'Require approval when an action is consequential, irreversible, ambiguous, outside the system’s validated scope or governed by professional or organisational accountability.' },
      { question: 'Can a prompt enforce human approval?', answer: 'No. Approval must be represented in application state and verified by the backend before the action executes.' },
      { question: 'What should an approval audit record contain?', answer: 'It should identify the operation, reviewer, decision, time, relevant version or evidence references and execution outcome, while following data-minimisation and retention rules.' }
    ],
    sources: [
      { title: 'Function calling', publisher: 'OpenAI API documentation', url: 'https://developers.openai.com/api/docs/guides/function-calling' },
      { title: 'AI Risk Management Framework', publisher: 'NIST', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
      { title: 'OWASP GenAI Security Project', publisher: 'OWASP', url: 'https://genai.owasp.org/' }
    ],
    relatedLinks: [{ label: 'AI Engineering Foundations', href: '/learn' }, { label: 'Engineering projects', href: '/projects' }]
  },
  {
    slug: 'ai-achievements-2026',
    title: 'AI Achievements in 2026: What Really Changed',
    description: 'The AI results that mattered in 2026, in maths, software, medicine, biology, weather and driverless cars, with how well each one has been checked.',
    answer: 'The biggest AI achievement of 2026 was in mathematics: Science magazine named AI’s effect on maths its Breakthrough of the Year. AI also took on longer software tasks, a drug found and designed with AI entered a Phase 3 trial, and driverless cars passed 925,000 rides in a week. Several headline results are still being checked.',
    category: 'AI in Practice',
    tags: [
      'AI achievements 2026',
      'AI research',
      'AI agents',
      'AI in healthcare',
      'AI regulation'
    ],
    publishedAt: '2027-01-02T00:00:00.000Z',
    updatedAt: '2027-01-02T00:00:00.000Z',
    status: 'draft',
    sections: [
      {
        type: 'lead',
        text: 'In 2026 the useful question about AI changed. It used to be “can it do this?” More and more, it is “who checked it?” This is a short review of what AI achieved in the year, and how strong the evidence is for each result.'
      },
      {
        type: 'heading',
        id: 'at-a-glance',
        text: 'The year at a glance'
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          'Mathematics: an AI model disproved a conjecture from 1946, and a computer-checked proof of the Riemann hypothesis was released.',
          'Software: the length of task that AI agents can finish kept doubling, roughly every 3.6 months by one measure.',
          'Medicine: a drug found and designed with AI gave its first Phase 3 dose. It is not approved.',
          'Biology: AI helped write complete virus genomes, and 16 of them worked in the lab.',
          'Weather: Google released a global model that makes a new forecast every hour.',
          'Transport: Waymo gave more than 925,000 driverless rides in one week in December.'
        ]
      },
      {
        type: 'heading',
        id: 'mathematics',
        text: 'Mathematics had the biggest year'
      },
      {
        type: 'paragraph',
        text: 'In May, OpenAI said one of its internal models had disproved a conjecture Paul Erdős made in 1946. The question sounds simple: if you place points on a flat surface, how many pairs can be exactly one unit apart? The model found arrangements with more pairs than the conjecture allowed. OpenAI says outside mathematicians checked the proof.'
      },
      {
        type: 'paragraph',
        text: 'In November, Levent Alpöge, a mathematician at Anthropic, released a proof of the Riemann hypothesis, a question about prime numbers that had been open for 167 years. It was developed with Anthropic’s Claude, and it was written in Lean, a language that lets a computer check every step. Two groups that look after Lean and its maths library said the next day that they had verified it. The Wall Street Journal reported that Claude did not work alone: Alpöge guided it.'
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Checked by computer is not the same as reviewed',
        text: 'The Riemann proof had not been through journal peer review at the start of January 2027. The first version ran to about 17 million lines, some papers dispute it, and the Clay Mathematics Institute had not decided on its prize. OpenAI’s separate claim about the Navier–Stokes equations also still needs to be settled by experts.'
      },
      {
        type: 'heading',
        id: 'software',
        text: 'Software agents worked for longer'
      },
      {
        type: 'paragraph',
        text: 'METR, a research group that tests AI models, measures how long a task can be, in human working time, before an AI agent fails half the time. In its November update, that length was doubling roughly every 3.6 months. METR also warns that its results for very long tasks are uncertain, because there are few tasks hard enough to test them.'
      },
      {
        type: 'paragraph',
        text: 'Passing a test is still not the same as doing good work. In March, METR asked project maintainers to review code changes that had passed a well-known coding benchmark, SWE-bench Verified. They would have turned down roughly half of them. In February, OpenAI had already stopped using the same benchmark, after finding serious problems in 59.4% of the 138 tasks it examined.'
      },
      {
        type: 'heading',
        id: 'medicine-and-biology',
        text: 'Medicine and biology moved from design to testing'
      },
      {
        type: 'paragraph',
        text: 'Insilico Medicine started a Phase 3 trial of rentosertib, a treatment for a serious lung disease called idiopathic pulmonary fibrosis. AI was used both to find the target and to design the drug. The company announced the first patient’s dose in September. The trial plans to compare the drug with a placebo in 320 people over 52 weeks, and no regulator has approved it.'
      },
      {
        type: 'paragraph',
        text: 'In August, Science published work from Stanford and the Arc Institute in which AI models wrote complete genomes for viruses that infect bacteria. The team built nearly 300 designs in the lab, and 16 produced working viruses that killed E. coli. That is an early step towards new treatments for resistant infections. It also shows why this kind of work needs strong safety rules.'
      },
      {
        type: 'heading',
        id: 'everyday-world',
        text: 'AI reached more of daily life'
      },
      {
        type: 'paragraph',
        text: 'In September, Google released WeatherNext 3, which uses live satellite images to make a global forecast every hour. Google says it now supports weather in Search, Gemini and Maps. Its accuracy figures are the company’s own best cases, so read them with care.'
      },
      {
        type: 'paragraph',
        text: 'Waymo’s driverless cars gave more than 925,000 rides in one week in December, according to the company. That makes it one of the clearest examples of AI working in public, every day, at scale.'
      },
      {
        type: 'heading',
        id: 'rules',
        text: 'The rules started to catch up'
      },
      {
        type: 'paragraph',
        text: 'In Europe, most of the AI Act’s transparency duties began to apply on 2 August 2026, such as telling people when they are talking to a chatbot. The stricter rules for high-risk systems were delayed: to 2 December 2027 for uses such as recruitment and education, and to 2 August 2028 for AI built into regulated products such as medical devices.'
      },
      {
        type: 'heading',
        id: 'what-it-means',
        text: 'What this means if you build with AI'
      },
      {
        type: 'paragraph',
        text: 'I build AI agents for healthcare software, where a confident wrong answer can do harm. The lesson I take from 2026 is that checking has become the main job. These habits help:'
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          'Decide how you will check a result before you ask AI to produce it.',
          'Test with your own tasks. A public benchmark may be too easy, or already known to the model.',
          'Keep a named person responsible for any decision that affects someone’s health, money or rights.',
          'Write down what the system was given, what it did and who approved it.',
          'Ask who measured a claim. A company’s own figure is a starting point, not proof.'
        ]
      },
      {
        type: 'heading',
        id: 'limits',
        text: 'What this review leaves out'
      },
      {
        type: 'paragraph',
        text: 'This is a selection, not a full list, and it was written on 2 January 2027. Some results come from the companies that made them, and I say so where that is the case. The maths claims are moving quickly, so their status may have changed since.'
      }
    ],
    faqs: [
      {
        question: 'What was the biggest AI achievement of 2026?',
        answer: 'Mathematics. Science magazine named AI’s effect on maths its 2026 Breakthrough of the Year, and its coverage included the Riemann hypothesis proof.'
      },
      {
        question: 'Did AI solve the Riemann hypothesis?',
        answer: 'A mathematician working with AI released a proof in November 2026, and computers have checked it. It was not the work of AI alone, and it had not been peer reviewed by a journal at the start of January 2027.'
      },
      {
        question: 'Was a drug designed by AI approved in 2026?',
        answer: 'Rentosertib, the best-known example, was not. It entered a Phase 3 trial in 2026, and its maker says no regulator has approved it.'
      },
      {
        question: 'Can AI agents replace software engineers?',
        answer: 'The evidence from 2026 does not show that. Agents can finish longer tasks, but maintainers in one study would have turned down roughly half of the code changes that passed automated tests.'
      }
    ],
    sources: [
      {
        title: 'The AI revolution in math is Science’s 2026 Breakthrough of the Year',
        publisher: 'Science',
        url: 'https://www.science.org/toc/science/394/6830',
        note: 'The issue that names the award, published in December 2026.'
      },
      {
        title: 'An OpenAI model has disproved a central conjecture in discrete geometry',
        publisher: 'OpenAI',
        url: 'https://openai.com/index/model-disproves-discrete-geometry-conjecture/',
        note: 'The company’s account of the 1946 conjecture and how the proof was checked.'
      },
      {
        title: 'Alpöge’s proof of the Riemann hypothesis',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Alp%C3%B6ge%27s_proof_of_the_Riemann_hypothesis',
        note: 'A summary with links to the statements, reviews and criticism.'
      },
      {
        title: 'Q4 2026 capability update',
        publisher: 'METR',
        url: 'https://metr.org/blog/2026-11-20-q4-2026-capability-update/',
        note: 'How quickly the length of task AI agents can finish is growing.'
      },
      {
        title: 'Many SWE-bench-passing PRs would not be merged into main',
        publisher: 'METR',
        url: 'https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/',
        note: 'Maintainers review code changes that passed the tests.'
      },
      {
        title: 'Why we no longer evaluate SWE-bench Verified',
        publisher: 'OpenAI',
        url: 'https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/',
        note: 'The problems found in a widely used coding benchmark.'
      },
      {
        title: 'First patient dosed in the rentosertib Phase 3 trial',
        publisher: 'Insilico Medicine',
        url: 'https://insilico.com/news/isn1009261-insilico-medicine-doses-first-patient-genesis-ipf-3',
        note: 'The trial’s design and the drug’s status, from its maker.'
      },
      {
        title: 'Generative design of novel bacteriophages with genome language models',
        publisher: 'bioRxiv',
        url: 'https://www.biorxiv.org/content/10.1101/2025.09.12.675911',
        note: 'The early version of the paper that Science published in August 2026.'
      },
      {
        title: 'Introducing WeatherNext 3',
        publisher: 'Google DeepMind',
        url: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/introducing-weathernext-3/',
        note: 'What the weather model does, with the company’s own figures.'
      },
      {
        title: '2026 year in review',
        publisher: 'Waymo',
        url: 'https://waymo.com/blog/2026/12/2026-year-in-review/',
        note: 'Weekly rides and miles, from the company.'
      },
      {
        title: 'AI Act: regulatory framework',
        publisher: 'European Commission',
        url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
        note: 'The official dates for each part of the law.'
      }
    ],
    relatedLinks: [
      {
        label: 'How I built one platform for 25+ AI agents',
        href: '/projects/ai-agent-platform'
      },
      {
        label: 'Testing speech to text on difficult audio',
        href: '/projects/speech-to-text-evaluation'
      },
      {
        label: 'Learn AI engineering',
        href: '/learn'
      }
    ]
  },
]);

export function getPublishedArticles(): Article[] {
  return articles.filter((article) => article.status === 'published');
}

export function getArticlesForReview(): Article[] {
  return articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
