import { lessonSchema, type Lesson, type LessonBlock } from '@/content/lessons';

function insertAfter(
  blocks: LessonBlock[],
  predicate: (block: LessonBlock) => boolean,
  additions: LessonBlock[],
): LessonBlock[] {
  const index = blocks.findIndex(predicate);
  if (index < 0) return [...blocks, ...additions];
  return [...blocks.slice(0, index + 1), ...additions, ...blocks.slice(index + 1)];
}

function replaceExercise(
  blocks: LessonBlock[],
  heading: string,
  practice: LessonBlock,
): LessonBlock[] {
  const index = blocks.findIndex(
    (block) => block.type === 'heading' && block.text === heading,
  );
  if (index < 0) return [...blocks, practice];

  let end = index + 1;
  while (end < blocks.length && blocks[end].type !== 'heading') end += 1;
  return [...blocks.slice(0, index), practice, ...blocks.slice(end)];
}

function reviewLandscape(lesson: Lesson): Lesson {
  let blocks: LessonBlock[] = lesson.blocks.map((block): LessonBlock => {
    if (block.type !== 'diagram') return block;
    return {
      type: 'architecture',
      variant: 'layered',
      title: 'Core LLM application architecture',
      subtitle: 'From a customer request to a controlled, observable response',
      description: 'An LLM application is a coordinated software system. The model is only one component: the application authenticates the caller, assembles permitted context, routes model and tool work, validates outcomes and records evidence.',
      layers: [
        { id: 'entry', number: 1, title: 'Experience and access layer', description: 'Accept the request and establish trusted identity.', accent: 'blue', components: [
          { id: 'client', title: 'Client application', description: 'Collects the user request and presents the result.', icon: 'app' },
          { id: 'api', title: 'Backend API', description: 'Applies request limits and application rules.', icon: 'server' },
          { id: 'identity', title: 'Identity and access', description: 'Identifies the caller and permitted resources.', icon: 'shield' },
        ]},
        { id: 'orchestration', number: 2, title: 'Orchestration layer', description: 'Coordinates the work required to answer the request.', accent: 'teal', components: [
          { id: 'context', title: 'Context builder', description: 'Selects relevant history and permitted evidence.', icon: 'workflow' },
          { id: 'router', title: 'Model router', description: 'Chooses a model and response strategy.', icon: 'network' },
          { id: 'tools', title: 'Tool adapter', description: 'Validates tool names and argument contracts.', icon: 'tool' },
        ]},
        { id: 'model', number: 3, title: 'Model and capability layer', description: 'Generate language and request bounded application capabilities.', accent: 'violet', components: [
          { id: 'llm', title: 'LLM provider', description: 'Interprets context and produces a response or tool request.', icon: 'brain' },
          { id: 'domain', title: 'Domain services', description: 'Owns authoritative state and business operations.', icon: 'server' },
          { id: 'retrieval', title: 'Retrieval service', description: 'Finds relevant knowledge where required.', icon: 'search' },
        ]},
        { id: 'data', number: 4, title: 'Data and knowledge layer', description: 'Provides the trusted information used by the application.', accent: 'green', components: [
          { id: 'operational', title: 'Operational database', description: 'Stores orders, users and application records.', icon: 'database' },
          { id: 'vector', title: 'Vector index', description: 'Stores embeddings for semantic retrieval.', icon: 'network' },
          { id: 'sources', title: 'Knowledge sources', description: 'Contains approved documents and reference material.', icon: 'file' },
        ]},
        { id: 'quality', number: 5, title: 'Validation and quality layer', description: 'Checks the output before the application relies on it.', accent: 'amber', components: [
          { id: 'schema', title: 'Schema validation', description: 'Checks types, required fields and output shape.', icon: 'shield' },
          { id: 'policy', title: 'Business rules', description: 'Checks ownership, permission and allowed state changes.', icon: 'shield' },
          { id: 'eval', title: 'Evaluation', description: 'Measures answer quality and task success.', icon: 'chart' },
        ]},
      ],
      sidePanels: [
        { title: 'Governance boundary', accent: 'rose', items: [
          { title: 'Access control', description: 'Enforces caller and resource permissions.', icon: 'shield' },
          { title: 'Audit events', description: 'Records important decisions and side effects.', icon: 'file' },
          { title: 'Human approval', description: 'Adds review gates for sensitive operations.', icon: 'user' },
        ]},
        { title: 'Observability and feedback', accent: 'blue', items: [
          { title: 'Traces and logs', description: 'Shows the path of each request.', icon: 'workflow' },
          { title: 'Metrics and alerts', description: 'Tracks latency, errors, usage and cost.', icon: 'chart' },
          { title: 'Regression feedback', description: 'Turns failures into new evaluation cases.', icon: 'search' },
        ]},
      ],
      legend: [
        { style: 'solid', label: 'Primary request and data flow' },
        { style: 'dashed', label: 'Feedback and cross-layer signals' },
        { style: 'boundary', label: 'Cross-cutting control boundary' },
      ],
    };
  });

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'architecture' && block.title === 'Core LLM application architecture',
    [{
      type: 'interactive_diagram',
      title: 'Explore the model and tool boundary',
      description: 'Select each component to inspect its responsibility. The dashed connections show the model/tool request and result loop; trusted services still enforce permissions and own application state.',
      nodes: [
        { id: 'customer', title: 'Customer', description: 'Asks a question or requests an action.', detail: 'The customer interacts with the application, not directly with internal tools or databases.', icon: 'user', accent: 'blue', x: 0, y: 100 },
        { id: 'backend', title: 'Backend API', description: 'Authenticates and authorises the request.', detail: 'Uses the authenticated session and policy checks. It does not trust identity claims generated by the model.', icon: 'server', accent: 'blue', x: 260, y: 100 },
        { id: 'orchestrator', title: 'Orchestrator', description: 'Builds context and routes model work.', detail: 'Selects permitted context, model configuration and available tool contracts.', icon: 'workflow', accent: 'teal', x: 520, y: 100 },
        { id: 'model', title: 'LLM', description: 'Produces an answer or proposes a tool call.', detail: 'The model can request a capability. It cannot grant itself permissions or execute the backend service.', icon: 'brain', accent: 'violet', x: 790, y: 100 },
        { id: 'adapter', title: 'Tool adapter', description: 'Validates tool name and argument shape.', detail: 'Rejects unknown tools, malformed arguments and operations that are not available in this workflow.', icon: 'tool', accent: 'amber', x: 790, y: 340 },
        { id: 'domain', title: 'Domain service', description: 'Checks rules and executes allowed work.', detail: 'Consults authoritative application state, verifies ownership and performs only permitted side effects.', icon: 'database', accent: 'green', x: 520, y: 340 },
      ],
      edges: [
        { id: 'customer-backend', source: 'customer', target: 'backend', style: 'solid', label: 'request' },
        { id: 'backend-orchestrator', source: 'backend', target: 'orchestrator', style: 'solid', label: 'authorised context' },
        { id: 'orchestrator-model', source: 'orchestrator', target: 'model', style: 'solid', label: 'model request' },
        { id: 'model-adapter', source: 'model', target: 'adapter', style: 'dashed', label: 'tool request' },
        { id: 'adapter-domain', source: 'adapter', target: 'domain', style: 'solid', label: 'validated operation' },
        { id: 'domain-model', source: 'domain', target: 'model', style: 'dashed', label: 'tool result' },
        { id: 'model-orchestrator', source: 'model', target: 'orchestrator', style: 'dashed', label: 'final response' },
      ],
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'interactive_diagram' && block.title === 'Explore the model and tool boundary',
    [{
      type: 'process_flow',
      title: 'Follow one request through the application',
      description: 'Step through a complete request, including the tool call and the return path to the model.',
      steps: [
        { title: 'Authenticate', description: 'The backend identifies the caller and confirms the request can enter the application.', detail: 'Identity comes from the trusted session or access token, never from model-generated text.', icon: 'shield' },
        { title: 'Assemble context', description: 'The application selects only the conversation state and evidence that the caller is permitted to use.', detail: 'Keep the context relevant, bounded and labelled so retrieved text is not confused with trusted instructions.', icon: 'search' },
        { title: 'Request a model response', description: 'The model reasons over the supplied context and may return text or a structured tool request.', detail: 'A tool request is a proposal. The application must still validate it.', icon: 'brain' },
        { title: 'Validate and authorise', description: 'The backend checks the tool name, arguments, caller permission and current business state.', detail: 'Schema validation checks structure; authorisation checks whether this caller may perform this operation on this resource.', icon: 'shield' },
        { title: 'Execute the domain service', description: 'The trusted service reads or changes authoritative application state only when all checks pass.', detail: 'The service returns a success, denial or failure result. It must not silently treat a rejected operation as successful.', icon: 'database' },
        { title: 'Return and evaluate', description: 'The tool result is sent back to the model; the final response is validated and observed.', detail: 'Capture traces and outcome signals so failures can become evaluation cases and future improvements.', icon: 'chart' },
      ],
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'paragraph' && block.text.startsWith('For example, a model might request a cancel_order operation.'),
    [{
      type: 'worked_example',
      title: 'Work through a cancellation request',
      scenario: 'A signed-in customer says: “Cancel order ORD-1042.” The model decides a cancellation tool may be relevant. Follow the request through the application boundary.',
      steps: [
        {
          title: 'Identify the caller and resource',
          explanation: 'The backend obtains the customer identity from the authenticated session and loads ORD-1042 from the order service. It does not trust a customer ID supplied by the model.',
          evidence: 'caller = authenticatedSession.userId\norder = orders.get("ORD-1042")',
        },
        {
          title: 'Check permission and business state',
          explanation: 'The domain service verifies that the order belongs to the caller and that its current state permits cancellation. A valid tool-call payload cannot bypass either check.',
          evidence: 'order.customerId === caller.id\norder.status === "processing"',
        },
        {
          title: 'Execute only the permitted operation',
          explanation: 'If the checks pass and any required confirmation has been obtained, the service performs the cancellation. Otherwise it returns a controlled denial without changing the order.',
        },
        {
          title: 'Return the tool result and validate the answer',
          explanation: 'The tool result is sent back to the model so it can explain the outcome. The application checks the final response and records an appropriate audit event.',
        },
      ],
      takeaway: 'The model proposes an operation; authenticated application code decides whether it may happen and the domain service owns the state change.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'worked_example' && block.title === 'Work through a cancellation request',
    [{
      type: 'knowledge_check',
      question: 'The model produces a perfectly valid cancel_order tool call for an order belonging to a different customer. What should happen?',
      hint: 'Separate the quality of the tool-call arguments from the caller’s authority to perform the action.',
      options: [
        { id: 'execute', text: 'Execute it because the tool arguments match the schema.', correct: false, feedback: 'Schema validity proves only that the arguments have the expected shape. It does not prove that the caller owns the order.' },
        { id: 'backend', text: 'The backend checks ownership and denies the operation.', correct: true, feedback: 'Correct. The backend and domain service enforce authorisation using trusted identity and order data.' },
        { id: 'prompt', text: 'Ask the model whether the customer is allowed to cancel it.', correct: false, feedback: 'The model is not the source of truth for identity or permissions. Those checks belong in trusted application code.' },
      ],
      explanation: 'Tool schemas validate structure. Authorisation uses trusted identity and domain data. Both are required before an operation with side effects.',
    }],
  );

  blocks = replaceExercise(
    blocks,
    'Exercise: sketch a support assistant',
    {
      type: 'practice',
      title: 'Design a safe support assistant',
      scenario: 'You are designing a support assistant that can look up an order and request a cancellation. A customer must never see another customer’s order or trigger an unauthorised state change.',
      task: 'Sketch the components and request flow. Mark the source of truth, identity boundary, read-only lookup path, cancellation path, model/tool loop and the telemetry you would retain.',
      hints: [
        'Start with the authenticated customer identity before loading an order.',
        'Keep order ownership and cancellation eligibility checks inside the backend or domain service.',
        'Show the tool result returning to the model before the final customer-facing answer.',
        'Treat a denied or failed tool call as a normal outcome that the application must handle.',
      ],
      successCriteria: [
        'The order service is identified as the source of truth.',
        'The backend verifies customer identity and order ownership.',
        'Read-only lookup and state-changing cancellation have distinct permission checks.',
        'The model cannot directly execute tools or grant itself permission.',
        'The design includes safe failure handling and privacy-aware observability.',
      ],
      solution: 'A strong design routes every request through an authenticated backend. The backend retrieves only the caller’s authorised order, supplies focused context to the model, validates any proposed tool call, checks cancellation rules in the order service, executes only an allowed action, returns the result to the model and validates the final response. Denials do not change order state.',
    },
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'practice' && block.title === 'Design a safe support assistant',
    [{
      type: 'knowledge_check',
      question: 'Which component should remain authoritative for whether an order can be cancelled?',
      options: [
        { id: 'llm', text: 'The language model, because it understands the customer request.', correct: false, feedback: 'The model can interpret intent, but it does not own order state or business policy.' },
        { id: 'prompt', text: 'The system prompt, because it contains cancellation instructions.', correct: false, feedback: 'Prompts guide model behaviour. They are not enforceable access-control or transaction boundaries.' },
        { id: 'domain', text: 'The trusted order service or domain layer.', correct: true, feedback: 'Correct. The domain layer has access to authoritative order state and business rules.' },
      ],
      explanation: 'Keep authoritative state and business invariants in the service that owns the operation. The model is an interface to that capability, not its authority.',
    }],
  );

  return lessonSchema.parse({
    ...lesson,
    summary: 'Trace an LLM application request, understand the model/tool boundary and design safe application-side decisions.',
    durationMinutes: 30,
    outcomes: [
      'Draw the main components and trust boundaries of an LLM application.',
      'Trace a request through a complete model and tool cycle.',
      'Distinguish model-generated tool requests from authorised operations.',
      'Identify authoritative data sources, validation points and observability requirements.',
    ],
    blocks,
  });
}

function reviewContextAndOutputs(lesson: Lesson): Lesson {
  let blocks = lesson.blocks.map((block): LessonBlock => {
    if (block.type === 'chart') {
      return {
        type: 'architecture',
        variant: 'layered',
        title: 'Three validation layers between model output and action',
        subtitle: 'Valid JSON is not the same as a valid or authorised business operation',
        description: 'Each layer answers a different question. First confirm the response is complete and not a refusal. Then validate the required data shape. Finally check trusted application rules and permissions before saving or acting.',
        layers: [
          { id: 'response', number: 1, title: 'Response state', description: 'Classify the model outcome before reading it as a record.', accent: 'blue', components: [
            { id: 'completed', title: 'Completion', description: 'Was generation completed rather than interrupted?', icon: 'workflow' },
            { id: 'refusal', title: 'Refusal handling', description: 'Treat a refusal as a distinct application outcome.', icon: 'shield' },
          ]},
          { id: 'schema', number: 2, title: 'Structural validation', description: 'Check whether the output follows the required contract.', accent: 'violet', components: [
            { id: 'parse', title: 'JSON parsing', description: 'Can the response be parsed as JSON?', icon: 'code' },
            { id: 'shape', title: 'Schema validation', description: 'Are required fields, types and constraints satisfied?', icon: 'file' },
            { id: 'unknown', title: 'Unknown properties', description: 'Reject or handle unexpected fields deliberately.', icon: 'shield' },
          ]},
          { id: 'business', number: 3, title: 'Business validation', description: 'Use trusted application state to decide whether an operation is allowed.', accent: 'green', components: [
            { id: 'date', title: 'Domain constraints', description: 'Is the date or value valid in the business context?', icon: 'chart' },
            { id: 'permission', title: 'Authorisation', description: 'May this caller perform this action on this resource?', icon: 'user' },
            { id: 'sideeffect', title: 'Controlled side effect', description: 'Only now may the application save or execute.', icon: 'database' },
          ]},
        ],
        sidePanels: [
          { title: 'Failure outcomes', accent: 'amber', items: [
            { title: 'Incomplete', description: 'Resume, retry or ask for clarification.', icon: 'workflow' },
            { title: 'Invalid shape', description: 'Reject and report a structured validation error.', icon: 'shield' },
            { title: 'Business denial', description: 'Return a safe explanation without changing state.', icon: 'user' },
          ]},
        ],
        legend: [
          { style: 'solid', label: 'Validation proceeds in order' },
          { style: 'boundary', label: 'Do not cross into side effects before all checks pass' },
        ],
      };
    }
    if (block.type === 'code' && block.label === 'Validate shape and a domain constraint with Zod') {
      return {
        ...block,
        label: 'Strictly validate the event shape and calendar date',
        code: [
          "import { z } from 'zod';",
          '',
          'const EventSchema = z.strictObject({',
          '  name: z.string().trim().min(1),',
          '  date: z.iso.date(),',
          '  participants: z.array(z.string().trim().min(1)).min(1),',
          '});',
          '',
          'const result = EventSchema.safeParse(untrustedModelData);',
          '',
          'if (!result.success) {',
          '  // Reject the value; do not pass it to business logic.',
          "  throw new Error('The generated event data is invalid.');",
          '}',
          '',
          'const event = result.data;',
          '// Check trusted business rules before saving or acting.',
        ].join('\n'),
      };
    }
    return block;
  });

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'code' && block.label === 'A small JSON Schema',
    [{
      type: 'code',
      language: 'typescript',
      label: 'Request structured output with the OpenAI Responses API',
      code: [
        "import OpenAI from 'openai';",
        "import { zodTextFormat } from 'openai/helpers/zod';",
        "import { z } from 'zod';",
        '',
        'const ModelEvent = z.strictObject({',
        '  name: z.string(),',
        '  date: z.string(),',
        '  participants: z.array(z.string()),',
        '});',
        '',
        'const client = new OpenAI();',
        'const response = await client.responses.parse({',
        "  model: process.env.OPENAI_MODEL!,",
        '  input: [',
        '    { role: "system", content: "Extract the meeting details. Do not invent missing values." },',
        '    { role: "user", content: meetingNotes },',
        '  ],',
        '  text: { format: zodTextFormat(ModelEvent, "meeting_event") },',
        '});',
        '',
        'if (response.status !== "completed") {',
        '  throw new Error("The model response was not completed.");',
        '}',
        'const message = response.output.find((item) => item.type === "message");',
        'const refusal = message?.content.find((item) => item.type === "refusal");',
        'if (refusal?.type === "refusal") {',
        '  throw new Error(`The model refused the request: ${refusal.refusal}`);',
        '}',
        'const parsed = response.output_parsed;',
        'if (!parsed) throw new Error("No parsed event was returned.");',
        '',
        '// Apply calendar, permission and duplicate checks before saving.',
        'const dateCheck = z.iso.date().safeParse(parsed.date);',
        'if (!dateCheck.success) throw new Error("Invalid calendar date.");',
      ].join('\n'),
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'list'
      && block.style === 'ordered'
      && block.items[0]?.startsWith('Authenticate the caller'),
    [{
      type: 'architecture',
      variant: 'pipeline',
      title: 'Assemble only the context this request needs',
      subtitle: 'The request is constructed deliberately, not by replaying everything',
      description: 'The backend starts with an authenticated caller, selects permitted records, trims conversation history, retrieves relevant evidence, applies privacy and token-budget rules, and only then constructs the model request.',
      layers: [
        { id: 'sources', number: 1, title: 'Trusted inputs', description: 'Collect candidate information from authorised sources.', accent: 'blue', components: [
          { id: 'caller', title: 'Authenticated caller', description: 'Identity and current request.', icon: 'user' },
          { id: 'records', title: 'Permitted records', description: 'Only data the caller can access.', icon: 'database' },
          { id: 'sources-docs', title: 'Knowledge sources', description: 'Approved documents and references.', icon: 'file' },
        ]},
        { id: 'selection', number: 2, title: 'Relevance selection', description: 'Select a sufficient, focused subset for this request.', accent: 'teal', components: [
          { id: 'history', title: 'Conversation state', description: 'Relevant recent messages or a summary.', icon: 'workflow' },
          { id: 'retrieval', title: 'Evidence retrieval', description: 'Documents relevant to the current question.', icon: 'search' },
          { id: 'tools', title: 'Application data', description: 'Trusted state from domain services.', icon: 'server' },
        ]},
        { id: 'prepare', number: 3, title: 'Context preparation', description: 'Apply boundaries before sending content to a model.', accent: 'violet', components: [
          { id: 'privacy', title: 'Privacy filtering', description: 'Remove or transform unnecessary sensitive fields.', icon: 'shield' },
          { id: 'tokens', title: 'Token budget', description: 'Reserve space for instructions and output.', icon: 'chart' },
          { id: 'labels', title: 'Trust labels', description: 'Separate instructions from untrusted retrieved text.', icon: 'file' },
        ]},
        { id: 'request', number: 4, title: 'Model request', description: 'Send only the context required for the task.', accent: 'green', components: [
          { id: 'prompt', title: 'Instruction assembly', description: 'Combine role, task and response contract.', icon: 'code' },
          { id: 'model', title: 'Model invocation', description: 'Call the selected provider and model.', icon: 'brain' },
        ]},
      ],
      sidePanels: [
        { title: 'Cross-cutting guardrails', accent: 'amber', items: [
          { title: 'Access control', description: 'Never retrieve data before checking permission.', icon: 'shield' },
          { title: 'Privacy', description: 'Minimise sensitive context.', icon: 'user' },
          { title: 'Budget and quality', description: 'Track context size and retrieval relevance.', icon: 'chart' },
        ]},
      ],
      legend: [
        { style: 'solid', label: 'Context selection and assembly' },
        { style: 'boundary', label: 'Privacy and permission boundary' },
      ],
    }],

  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'architecture' && block.title === 'Assemble only the context this request needs',
    [{
      type: 'knowledge_check',
      question: 'Why is sending the entire conversation history on every request often a poor default?',
      hint: 'Think about relevance, token budgets, privacy and how much context a model can usefully attend to.',
      options: [
        { id: 'all-history', text: 'Because a model cannot accept previous messages.', correct: false, feedback: 'Previous messages can be included. The issue is selecting which history is useful and appropriate for the current task.' },
        { id: 'focused', text: 'It can add irrelevant or sensitive material, consume the context budget and obscure the information that matters.', correct: true, feedback: 'Correct. Select a sufficient summary and relevant recent messages rather than blindly replaying everything.' },
        { id: 'stateless', text: 'Because every model request automatically remembers all earlier requests.', correct: false, feedback: 'Do not assume provider-side or model-side memory. Your application must deliberately provide the state required for each request.' },
      ],
      explanation: 'Context should be deliberately assembled from relevant, permitted information. More tokens do not automatically produce a better answer.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'diagram' && block.title === 'Three layers between model output and a business operation',
    [{
      type: 'worked_example',
      title: 'A response can pass one check and still be wrong',
      scenario: 'A model returns this object for a meeting invitation. The JSON is well formed and contains the expected fields.',
      steps: [
        {
          title: 'Parse the JSON',
          explanation: 'The object is syntactically valid JSON, so a JSON parser can read it. This says nothing about whether its values make sense.',
          evidence: '{"name":"Planning meeting","date":"not-a-date","participants":["Alex"]}',
        },
        {
          title: 'Validate the schema',
          explanation: 'A schema checks required properties, types and additional-property rules. With the strict Zod schema shown below, the date format is rejected because it is not a valid ISO calendar date.',
          evidence: 'date: z.iso.date()',
        },
        {
          title: 'Check trusted business rules',
          explanation: 'Even a schema-valid date may be in the past, outside the permitted booking window or disallowed for the caller. These checks require trusted application data.',
        },
        {
          title: 'Authorise before a side effect',
          explanation: 'Only after validation should the service check whether the caller may create the meeting and whether the participants may be added. The model must never decide permission.',
        },
      ],
      takeaway: 'JSON parsing, schema validation and business validation answer different questions. Passing one layer never implies that the next layer will pass.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'code' && block.label === 'Strictly validate the event shape and calendar date',
    [{
      type: 'worked_example',
      title: 'A schema-valid value can still violate policy',
      scenario: 'Assume the model returns a complete event with a correctly formatted date. The date is three months in the past, and the caller is not allowed to create events for this team.',
      steps: [
        {
          title: 'The response is complete',
          explanation: 'The provider reports a completed response and no refusal. The application can now inspect the parsed object rather than treating a partial response as a record.',
        },
        {
          title: 'The object passes structural validation',
          explanation: 'The title, date and participants have the required types, and the strict object contains no unexpected properties.',
          evidence: '{"name":"Planning meeting","date":"2026-03-10","participants":["Alex"]}',
        },
        {
          title: 'Business validation rejects the request',
          explanation: 'The date is outside the booking window and the caller lacks permission for the selected team. These checks use trusted policy and identity data, not model output.',
        },
        {
          title: 'No side effect is performed',
          explanation: 'The service returns a controlled explanation or asks the user to choose an allowed date and team. It does not create the meeting.',
        },
      ],
      takeaway: 'Structured output makes data easier to consume; it does not make the data true, current, permitted or safe to execute.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'architecture' && block.title === 'Three validation layers between model output and action',
    [{
      type: 'interactive_diagram',
      title: 'Explore the structured-output validation path',
      description: 'Select each stage to understand what it checks. Failure branches stop untrusted data before it reaches a database or external side effect.',
      nodes: [
        { id: 'response', title: 'Provider response', description: 'Inspect completion and refusal state.', detail: 'Check response.status and classify refusals, incomplete output and provider errors separately.', icon: 'brain', accent: 'blue', x: 0, y: 100 },
        { id: 'parse', title: 'JSON parsing', description: 'Convert the completed output into data.', detail: 'Parsing verifies JSON syntax only. It does not verify required fields, business meaning or permission.', icon: 'code', accent: 'teal', x: 240, y: 100 },
        { id: 'schema', title: 'Schema validation', description: 'Verify types, required fields and constraints.', detail: 'Use a strict schema where appropriate. Reject or deliberately handle unexpected fields.', icon: 'file', accent: 'violet', x: 480, y: 100 },
        { id: 'business', title: 'Business rules', description: 'Check the data against trusted application state.', detail: 'Check real calendar dates, policy windows, resource ownership, duplicates and operation-specific rules.', icon: 'shield', accent: 'amber', x: 720, y: 100 },
        { id: 'action', title: 'Controlled operation', description: 'Save or execute only after all checks pass.', detail: 'The domain service remains authoritative and should record the outcome of any side effect.', icon: 'database', accent: 'green', x: 960, y: 100 },
        { id: 'refusal', title: 'Refusal or incomplete', description: 'Handle as a distinct response state.', detail: 'Do not pass a refusal or incomplete response into the normal data-processing path.', icon: 'user', accent: 'rose', x: 0, y: 340 },
        { id: 'invalid', title: 'Invalid structure', description: 'Reject and report validation issues.', detail: 'Do not silently repair unknown fields or invent missing data. Apply an explicit retry or clarification policy.', icon: 'shield', accent: 'rose', x: 480, y: 340 },
        { id: 'denied', title: 'Business denial', description: 'Return a safe result without a side effect.', detail: 'A schema-valid object can still be disallowed by trusted business rules or caller permissions.', icon: 'shield', accent: 'rose', x: 960, y: 340 },
      ],
      edges: [
        { id: 'response-parse', source: 'response', target: 'parse', style: 'solid', label: 'completed' },
        { id: 'parse-schema', source: 'parse', target: 'schema', style: 'solid', label: 'parsed object' },
        { id: 'schema-business', source: 'schema', target: 'business', style: 'solid', label: 'schema-valid' },
        { id: 'business-action', source: 'business', target: 'action', style: 'solid', label: 'allowed' },
        { id: 'response-refusal', source: 'response', target: 'refusal', style: 'dashed', label: 'refused / incomplete' },
        { id: 'schema-invalid', source: 'schema', target: 'invalid', style: 'dashed', label: 'invalid shape' },
        { id: 'business-denied', source: 'business', target: 'denied', style: 'dashed', label: 'policy denial' },
      ],
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'interactive_diagram' && block.title === 'Explore the structured-output validation path',
    [{
      type: 'infographic',
      title: 'Three different meanings of “valid”',
      subtitle: 'A reliable application checks all three before it trusts generated data.',
      items: [
        { number: '01', title: 'Syntactically valid', description: 'The output can be parsed as JSON. The format is readable, but the values may still be wrong.', icon: 'code', accent: 'blue' },
        { number: '02', title: 'Structurally valid', description: 'The object matches the schema: expected fields, types and constraints are present.', icon: 'file', accent: 'violet' },
        { number: '03', title: 'Business-valid', description: 'The values comply with trusted policy, current application state and caller permissions.', icon: 'shield', accent: 'green' },
      ],
      takeaway: 'Passing a formatting or schema check never proves that a requested operation is true, permitted or safe.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'architecture' && block.title === 'Assemble only the context this request needs',
    [{
      type: 'math',
      display: true,
      latex: 'B_{remaining}=C_{window}-T_{instructions}-T_{history}-T_{evidence}-T_{output}',
      description: 'A simplified context-budget model. The application must reserve tokens for instructions, selected history, retrieved evidence and the expected response; the remaining budget is not a substitute for relevance.',
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'practice' && block.title === 'Build a reliable meeting extractor contract',
    [{
      type: 'process_flow',
      title: 'From model output to trusted application data',
      description: 'Use this sequence whenever generated data may be saved, shared or used to trigger an operation.',
      steps: [
        { title: 'Classify response', description: 'Check provider status, completion and refusal before consuming output.', detail: 'Handle provider errors, refusals and incomplete responses as distinct outcomes.', icon: 'brain' },
        { title: 'Parse and extract', description: 'Read the completed structured response using the provider response contract.', detail: 'Do not infer that a parsed value has business meaning merely because the API returned it.', icon: 'code' },
        { title: 'Validate schema', description: 'Check required fields, value types, strictness and domain-level format constraints.', detail: 'Use strict object validation when unexpected fields should be rejected, and make the behaviour explicit.', icon: 'file' },
        { title: 'Apply business rules', description: 'Check policy, current records, duplicates and the caller’s permission.', detail: 'Use trusted application state and services; never ask the model to authorise its own request.', icon: 'shield' },
        { title: 'Perform and observe', description: 'Save or execute through the domain service, then capture the outcome.', detail: 'Keep audit events and evaluation examples for denied, failed and successful cases.', icon: 'chart' },
      ],
    }],
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'worked_example' && block.title === 'A response can pass one check and still be wrong',
    [{
      type: 'knowledge_check',
      question: 'A model returns valid JSON with the correct fields and types, but the requested date is outside the organisation’s booking policy. What is the next decision?',
      hint: 'Ask which rule depends on organisation policy and trusted application state rather than the JSON structure.',
      options: [
        { id: 'save', text: 'Save it because the schema passed.', correct: false, feedback: 'A schema validates structure. It cannot prove that a date complies with a company booking policy.' },
        { id: 'prompt', text: 'Ask the model to decide whether the date is permitted.', correct: false, feedback: 'The model can explain or suggest alternatives, but business policy must be enforced by trusted application code.' },
        { id: 'domain', text: 'Reject or handle it using the trusted business-rule layer.', correct: true, feedback: 'Correct. The service must check the date against the authoritative policy before making a booking or saving the record.' },
      ],
      explanation: 'Structural validity and business validity are separate. A value can be a valid date and still be forbidden by the application.',
    }],
  );

  blocks = replaceExercise(
    blocks,
    'Exercise: design a meeting-summary extractor',
    {
      type: 'practice',
      title: 'Build a reliable meeting extractor contract',
      scenario: 'An assistant extracts meeting details from notes. The notes may omit a date, include duplicate attendees, contain an impossible date or ask the assistant to add a participant who is not authorised.',
      task: 'Design a strict response schema and a validation sequence. Decide which fields are required, how absent values are represented, which checks belong in the schema, and which require trusted application data.',
      hints: [
        'Start with the smallest useful output object: title, date, attendees and action items.',
        'Use a real calendar-date constraint rather than accepting any string as a date.',
        'Decide explicitly whether unknown properties should be rejected or stripped.',
        'Check attendee permissions and duplicate meetings after schema validation, using trusted application data.',
      ],
      successCriteria: [
        'The schema defines required fields, types and whether additional properties are allowed.',
        'Date validation checks a real calendar date, not just a string.',
        'Missing or uncertain information is not silently invented by the model.',
        'Refusals and incomplete responses are handled separately from completed structured output.',
        'Business rules and participant permissions are checked before saving or inviting anyone.',
      ],
      solution: 'Use a strict object with a non-empty title, an ISO calendar date, an attendee array and typed action items. Parse the provider response only after confirming completion and checking for refusal. Validate it with Zod, then check the date against booking policy, de-duplicate attendees, verify permissions and detect existing meetings before writing to the database or sending invitations.',
    },
  );

  blocks = insertAfter(
    blocks,
    (block) => block.type === 'practice' && block.title === 'Build a reliable meeting extractor contract',
    [{
      type: 'knowledge_check',
      question: 'Why should the application check for a refusal or incomplete response before consuming parsed structured output?',
      options: [
        { id: 'format', text: 'Because a refusal or incomplete generation may not provide a completed object matching the requested schema.', correct: true, feedback: 'Correct. A refusal is not ordinary structured data, and an incomplete response must not be treated as a completed record.' },
        { id: 'tokens', text: 'Because every structured response is invalid until the model is retried.', correct: false, feedback: 'Retries are not automatically required. The application should classify the outcome and apply a deliberate recovery policy.' },
        { id: 'schema', text: 'Because JSON Schema only works for text-only models.', correct: false, feedback: 'That is not the issue. The important distinction is response completion and refusal handling.' },
      ],
      explanation: 'Treat provider errors, incomplete output, refusal, schema failure and business-rule failure as distinct outcomes. Do not pass a partial or refused response into normal business logic.',
    }],
  );

  return lessonSchema.parse({
    ...lesson,
    summary: 'Assemble focused context, use schema-constrained model output and validate structure, business rules and permissions before acting.',
    durationMinutes: 35,
    outcomes: [
      'Assemble focused, permission-aware context for an individual model request.',
      'Explain the difference between JSON parsing, schema validation and business validation.',
      'Define a strict output contract and validate it with Zod.',
      'Handle refusals, incomplete responses and application errors as distinct outcomes.',
      'Apply trusted business rules before saving data or performing side effects.',
    ],
    blocks,
  });
}

export function applyLessonTeachingReview(lesson: Lesson): Lesson {
  if (lesson.slug === 'llm-application-landscape') return reviewLandscape(lesson);
  if (lesson.slug === 'context-and-structured-outputs') return reviewContextAndOutputs(lesson);
  return lesson;
}
