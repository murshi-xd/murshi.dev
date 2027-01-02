import { drawingIconNames } from '@/components/learning/drawing-icon-names';
import { z } from 'zod';
import { additionalLessons } from './advanced-lessons';

const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lead'), text: z.string().min(1) }),
  z.object({ type: z.literal('heading'), level: z.enum(['h2', 'h3']), text: z.string().min(1) }),
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({
    type: z.literal('code'),
    language: z.enum(['json', 'typescript', 'python']),
    label: z.string().min(1),
    code: z.string().min(1),
  }),
  z.object({
    type: z.literal('list'),
    style: z.enum(['ordered', 'unordered']),
    items: z.array(z.string().min(1)).min(1),
  }),
  // One fixed drawing: a screen showing a moment, and the name of each part of it. The limits
  // keep every line inside the drawing, which is scaled as a whole and never reflows.
  z.object({
    type: z.literal('scene'),
    title: z.string().min(1).max(80),
    /** What the picture shows, read out in place of the drawing. */
    about: z.string().min(1).max(400),
    caption: z.string().max(200).optional(),
    tone: z.enum(['blue', 'sky', 'violet', 'mint']).optional(),
    screen: z.object({
      title: z.string().min(1).max(24),
      rows: z.array(z.object({
        kind: z.enum(['you', 'device', 'status', 'note']),
        text: z.string().min(1).max(30),
      })).min(2).max(4),
    }),
    points: z.array(z.object({
      label: z.string().min(1).max(14),
      text: z.string().min(1).max(22),
    })).min(2).max(4),
  }).refine((scene) => scene.screen.rows.length === scene.points.length, {
    message: 'A scene needs one point for each row on its screen.',
  }),
  // A fixed picture of cards on a grid, joined by wires. Whether each line fits its card is
  // checked by `problems` in src/components/learning/drawing-layout.ts.
  z.object({
    type: z.literal('drawing'),
    title: z.string().min(1).max(80),
    about: z.string().min(1).max(400),
    caption: z.string().max(200).optional(),
    tone: z.enum(['blue', 'sky', 'violet', 'mint']).optional(),
    nodes: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/).max(24),
      label: z.string().min(1).max(24),
      note: z.string().max(64).optional(),
      col: z.number().int().min(1).max(4),
      row: z.number().int().min(1).max(5),
      span: z.number().int().min(1).max(4).optional(),
      rowSpan: z.number().int().min(1).max(5).optional(),
      step: z.number().int().min(1).max(9).optional(),
      /** A named icon before the label, in place of a step number. */
      icon: z.enum(drawingIconNames).optional(),
      /** A big number, with a few words beside it. */
      value: z.string().min(1).max(8).optional(),
      unit: z.string().max(28).optional(),
      /** A small table: a name on the left, its value on the right. */
      rows: z.array(z.object({ label: z.string().min(1).max(24), value: z.string().min(1).max(16) })).min(1).max(5).optional(),
      /** A small pill, for a status or a short figure. */
      tag: z.string().min(1).max(20).optional(),
      accent: z.boolean().optional(),
    })).min(2).max(8),
    wires: z.array(z.object({ from: z.string(), to: z.string() })).max(10),
  }),
  // A fixed bar picture: a few values side by side.
  z.object({
    type: z.literal('bars'),
    title: z.string().min(1).max(80),
    about: z.string().min(1).max(400),
    caption: z.string().max(200).optional(),
    tone: z.enum(['blue', 'sky', 'violet', 'mint']).optional(),
    /** What the numbers count, shown in the corner. */
    measure: z.string().min(1).max(40),
    bars: z.array(z.object({
      label: z.string().min(1).max(14),
      value: z.number().nonnegative(),
    })).min(2).max(6),
  }),
  z.object({
    type: z.literal('infographic'),
    title: z.string().min(1).max(140),
    subtitle: z.string().max(180).optional(),
    items: z.array(z.object({
      number: z.string().max(8).optional(),
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(220),
      icon: z.enum(['app', 'server', 'database', 'shield', 'brain', 'workflow', 'search', 'tool', 'chart', 'file', 'user', 'queue', 'cloud', 'code', 'network']),
      accent: z.enum(['blue', 'teal', 'green', 'violet', 'amber', 'rose']),
    })).min(2).max(8),
    takeaway: z.string().max(500).optional(),
  }),
  z.object({
    type: z.literal('architecture'),
    variant: z.enum(['layered', 'pipeline']),
    title: z.string().min(1).max(140),
    subtitle: z.string().max(180).optional(),
    description: z.string().min(1).max(1200),
    layers: z.array(z.object({
      id: z.string().regex(/^[a-z0-9_-]+$/),
      number: z.number().int().positive().optional(),
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(240),
      accent: z.enum(['blue', 'teal', 'green', 'violet', 'amber', 'rose']),
      components: z.array(z.object({
        id: z.string().regex(/^[a-z0-9_-]+$/),
        title: z.string().min(1).max(80),
        description: z.string().min(1).max(180),
        icon: z.enum(['app', 'server', 'database', 'shield', 'brain', 'workflow', 'search', 'tool', 'chart', 'file', 'user', 'queue', 'cloud', 'code', 'network']),
      })).min(1).max(5),
    })).min(2).max(7),
    sidePanels: z.array(z.object({
      title: z.string().min(1).max(90),
      accent: z.enum(['blue', 'teal', 'green', 'violet', 'amber', 'rose']),
      items: z.array(z.object({
        title: z.string().min(1).max(80),
        description: z.string().min(1).max(180),
        icon: z.enum(['app', 'server', 'database', 'shield', 'brain', 'workflow', 'search', 'tool', 'chart', 'file', 'user', 'queue', 'cloud', 'code', 'network']),
      })).min(1).max(5),
    })).max(2).optional(),
    legend: z.array(z.object({
      style: z.enum(['solid', 'dashed', 'boundary']),
      label: z.string().min(1).max(100),
    })).min(1).max(4),
  }).superRefine((diagram, context) => {
    const layerIds = diagram.layers.map((layer) => layer.id);
    if (new Set(layerIds).size !== layerIds.length) {
      context.addIssue({ code: 'custom', message: 'Architecture layer IDs must be unique.', path: ['layers'] });
    }
    const componentIds = diagram.layers.flatMap((layer) => layer.components.map((component) => component.id));
    if (new Set(componentIds).size !== componentIds.length) {
      context.addIssue({ code: 'custom', message: 'Architecture component IDs must be unique.', path: ['layers'] });
    }
  }),
  z.object({
    type: z.literal('interactive_diagram'),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(1000),
    nodes: z.array(z.object({
      id: z.string().regex(/^[a-z0-9_-]+$/),
      title: z.string().min(1).max(90),
      description: z.string().min(1).max(220),
      detail: z.string().max(700).optional(),
      icon: z.enum(['app', 'server', 'database', 'shield', 'brain', 'workflow', 'search', 'tool', 'chart', 'file', 'user', 'queue', 'cloud', 'code', 'network']),
      accent: z.enum(['blue', 'teal', 'green', 'violet', 'amber', 'rose']),
      x: z.number().finite().min(0).max(2000),
      y: z.number().finite().min(0).max(1600),
    })).min(2).max(12),
    edges: z.array(z.object({
      id: z.string().regex(/^[a-z0-9_-]+$/),
      source: z.string().regex(/^[a-z0-9_-]+$/),
      target: z.string().regex(/^[a-z0-9_-]+$/),
      label: z.string().max(80).optional(),
      style: z.enum(['solid', 'dashed']),
      animated: z.boolean().optional(),
    })).min(1).max(24),
  }).superRefine((diagram, context) => {
    const ids = diagram.nodes.map((node) => node.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: 'custom', message: 'Interactive diagram node IDs must be unique.', path: ['nodes'] });
    }
    const edgeIds = diagram.edges.map((edge) => edge.id);
    if (new Set(edgeIds).size !== edgeIds.length) {
      context.addIssue({ code: 'custom', message: 'Interactive diagram edge IDs must be unique.', path: ['edges'] });
    }
    diagram.edges.forEach((edge, index) => {
      if (!ids.includes(edge.source) || !ids.includes(edge.target)) {
        context.addIssue({ code: 'custom', message: 'Interactive diagram edges must reference existing nodes.', path: ['edges', index] });
      }
    });
  }),
  z.object({
    type: z.literal('process_flow'),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(1000),
    steps: z.array(z.object({
      title: z.string().min(1).max(100),
      description: z.string().min(1).max(400),
      detail: z.string().max(800).optional(),
      icon: z.enum(['app', 'server', 'database', 'shield', 'brain', 'workflow', 'search', 'tool', 'chart', 'file', 'user', 'queue', 'cloud', 'code', 'network']),
    })).min(2).max(8),
  }),
  z.object({
    type: z.literal('math'),
    latex: z.string().min(1).max(1800),
    description: z.string().min(1).max(500),
    display: z.boolean().default(true),
  }),
  z.object({
    type: z.literal('image'),
    assetPath: z.string().min(1).max(500).regex(/^[A-Za-z0-9][A-Za-z0-9/_.-]*$/).refine(
      (path) => path.split('/').every((segment) => segment.length > 0 && segment !== '.' && segment !== '..'),
      'Image paths must be relative paths inside the lesson-media bucket.',
    ),
    alt: z.string().min(1).max(300),
    caption: z.string().max(300).optional(),
    description: z.string().max(2000).optional(),
    width: z.number().int().min(64).max(3840),
    height: z.number().int().min(64).max(3840),
  }),
  z.object({
    type: z.literal('diagram'),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(1000),
    source: z.string().min(1).max(12000),
  }),
  z.object({
    type: z.literal('chart'),
    chartType: z.enum(['line', 'bar', 'area']),
    title: z.string().min(1).max(140),
    description: z.string().min(1).max(1000),
    xKey: z.string().min(1).max(80),
    xLabel: z.string().max(100).optional(),
    yLabel: z.string().max(100).optional(),
    series: z.array(z.object({
      dataKey: z.string().min(1).max(80),
      label: z.string().min(1).max(100),
      unit: z.string().max(24).optional(),
    })).min(1).max(4),
    data: z.array(z.record(z.string(), z.union([z.string().max(100), z.number().finite()])))
      .min(2).max(40),
  }).superRefine((chart, context) => {
    const keys = chart.series.map((series) => series.dataKey);
    if (new Set(keys).size !== keys.length) {
      context.addIssue({ code: 'custom', message: 'Chart series keys must be unique.', path: ['series'] });
    }
    chart.data.forEach((row, rowIndex) => {
      if (!(chart.xKey in row)) {
        context.addIssue({ code: 'custom', message: `Chart row is missing x-axis key "${chart.xKey}".`, path: ['data', rowIndex, chart.xKey] });
      }
      for (const key of keys) {
        if (typeof row[key] !== 'number' || !Number.isFinite(row[key])) {
          context.addIssue({ code: 'custom', message: `Chart value "${key}" must be a finite number.`, path: ['data', rowIndex, key] });
        }
      }
    });
  }),
  z.object({
    type: z.literal('worked_example'),
    title: z.string().min(1).max(140),
    scenario: z.string().min(1).max(1200),
    steps: z.array(z.object({
      title: z.string().min(1).max(120),
      explanation: z.string().min(1).max(1000),
      evidence: z.string().max(1000).optional(),
    })).min(2).max(7),
    takeaway: z.string().min(1).max(800),
  }),
  z.object({
    type: z.literal('knowledge_check'),
    question: z.string().min(1).max(500),
    options: z.array(z.object({
      id: z.string().regex(/^[a-z0-9_-]+$/),
      text: z.string().min(1).max(240),
      correct: z.boolean(),
      feedback: z.string().min(1).max(500),
    })).min(2).max(5),
    explanation: z.string().min(1).max(800),
    hint: z.string().max(400).optional(),
  }).superRefine((check, context) => {
    const ids = check.options.map((option) => option.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: 'custom', message: 'Knowledge-check option IDs must be unique.', path: ['options'] });
    }
    if (check.options.filter((option) => option.correct).length !== 1) {
      context.addIssue({ code: 'custom', message: 'A knowledge check must have exactly one correct option.', path: ['options'] });
    }
  }),
  z.object({
    type: z.literal('practice'),
    title: z.string().min(1).max(140),
    scenario: z.string().min(1).max(1200),
    task: z.string().min(1).max(1200),
    hints: z.array(z.string().min(1).max(500)).min(1).max(4),
    successCriteria: z.array(z.string().min(1).max(300)).min(2).max(6),
    solution: z.string().min(1).max(1600).optional(),
  }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['info', 'warning']),
    title: z.string().min(1),
    text: z.string().min(1),
  }),
]);

export const lessonSchema = z.object({
  courseSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  moduleSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  status: z.enum(['draft', 'published']),
  publishedAt: z.string().optional(),
  updatedAt: z.string().optional(),
  durationMinutes: z.number().int().positive(),
  outcomes: z.array(z.string().min(1)).min(1),
  blocks: z.array(contentBlockSchema).min(1),
  sources: z.array(
    z.object({
      title: z.string().min(1),
      publisher: z.string().min(1),
      url: z.string().url(),
      // One line on what the reader will find there.
      note: z.string().min(1).max(160).optional(),
    }),
  ).min(1),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonBlock = z.infer<typeof contentBlockSchema>;

/**
 * Local-first lesson content mirrors the CMS publication state. Published
 * lessons are indexable; draft lessons remain clearly labelled and no-index.
 * Visual blocks use validated asset paths, Mermaid source and bounded chart data.
 */
export const lessons: Lesson[] = z.array(lessonSchema).parse([
  {
    courseSlug: 'ai-engineering-foundations',
    moduleSlug: 'llm-application-foundations',
    slug: 'llm-application-landscape',
    title: 'The LLM application landscape',
    summary: 'Understand the components around a model and how a request moves through an LLM-powered application.',
    status: 'published',
    durationMinutes: 20,
    outcomes: [
      'Distinguish a model from the application built around it.',
      'Trace a request through the main application components.',
      'Explain the difference between context, persistent application state and retrieval.',
      'Identify where validation, permissions and observability belong.',
    ],
    blocks: [
      {
        type: 'lead',
        text: 'An LLM application is not just a prompt sent to a model. It is a software system that prepares context, controls access to data and tools, handles model responses, and remains responsible for what happens next.',
      },
      {
        type: 'diagram',
        title: 'One request, several trust boundaries',
        description: 'The request is authenticated and authorised before the application assembles context. The model may request a tool, but the application validates and authorises that action before execution. The final response is validated before it returns to the client.',
        source: 'flowchart LR\n  A[Client] --> B[Backend API]\n  B --> C[Identity and permissions]\n  C --> D[Application orchestrator]\n  D --> E[Context and retrieval]\n  E --> F[LLM provider]\n  F --> G[Output validation]\n  G --> H[Client response]\n  F -. tool request .-> I[Tool adapter]\n  I --> D\n  G -. invalid output .-> J[Safe fallback]',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'What makes an LLM application?',
      },
      {
        type: 'paragraph',
        text: 'A model generates an output from the input it receives. The application around it decides what the user is allowed to do, which model and instructions to use, what context to provide, whether external information is needed, and how to handle the result. Those responsibilities do not disappear because a model is involved.',
      },
      {
        type: 'paragraph',
        text: 'Think of the model as one component in a larger request-processing system. The interface, backend, data stores, retrieval layer, tool adapters, policy checks and monitoring all have distinct jobs. Keeping those responsibilities separate makes the system easier to test and change.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'A useful mental model: separate the responsibilities',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          'Client interface: collects the request and presents the response.',
          'API and identity layer: validates the request, identifies the caller and applies access rules.',
          'Application orchestrator: coordinates the model request, retrieval, tools and response handling.',
          'Context and retrieval: selects the information that is relevant and permitted for this request.',
          'Model provider: generates text or structured outputs and may request a tool.',
          'Tool adapters and domain services: perform approved operations against external systems.',
          'Data stores: retain application records, preferences, conversation state or source material as required.',
          'Evaluation and observability: record useful traces and measure quality, latency, failures and cost.',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Keep the boundary clear',
        text: 'The model can help interpret a request and propose a next step. Your application must still decide whether that step is valid, authorised and safe to execute.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Follow one request through the system',
      },
      {
        type: 'paragraph',
        text: 'Imagine a customer asks, “Where is my order?” A dependable application does not ask the model to guess. It first establishes who is making the request and which order information that person may access.',
      },
      {
        type: 'list',
        style: 'ordered',
        items: [
          'The client sends the message to your backend over an authenticated session.',
          'The backend validates the request and checks the caller’s permissions.',
          'The orchestrator retrieves the relevant order record from the authorised data source.',
          'The application builds a focused model request containing the question and permitted order details.',
          'The model generates a response. If it requests a developer-defined tool, the application validates the proposed arguments and checks permissions before executing it.',
          'The application validates the result, records appropriate telemetry and returns the response to the client.',
        ],
      },
      {
        type: 'paragraph',
        text: 'The model is useful for understanding the question and expressing the answer naturally. The order service remains the source of truth for order status, and the backend remains responsible for access control.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Tools are proposals, not permissions',
      },
      {
        type: 'paragraph',
        text: 'Tool or function calling gives a model a structured way to request an operation exposed by an application. In a client-tool flow, the model returns a tool call, the application runs the corresponding code, and the tool result is sent back to the model so it can continue. The model does not become the owner of the underlying business operation.',
      },
      {
        type: 'paragraph',
        text: 'For example, a model might request a cancel_order operation. The backend must still verify that the order belongs to the signed-in customer, that its current status permits cancellation, and that any required confirmation has been obtained. A well-formed tool call is not proof of authorisation.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Context is not the same as memory',
      },
      {
        type: 'paragraph',
        text: 'Context is the information supplied to a model for a particular interaction. It may include the current message, selected conversation history, retrieved documents and tool results. A model request can be stateless even when the product feels conversational: the application or provider must deliberately preserve and reuse the relevant conversation state.',
      },
      {
        type: 'paragraph',
        text: 'Retrieval adds another boundary. A retrieval system searches an external knowledge source and selects relevant material to include in the model request. It does not mean that the model has permanently learned those documents. Your application must decide which sources are searchable, who may access them and how retrieved content is presented.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Build with explicit trust boundaries',
      },
      {
        type: 'list',
        style: 'unordered',
        items: [
          'Validate user input and model-generated arguments at application boundaries.',
          'Enforce permissions in the backend and downstream services, not only in prompts or the user interface.',
          'Treat retrieved documents and model outputs as untrusted input; encode or validate them before using them elsewhere.',
          'Limit tools to the minimum functions, data and permissions required for the task.',
          'Log enough to investigate behaviour while protecting secrets and personal data.',
          'Evaluate realistic success cases, failure cases and attempts to manipulate the model or its context.',
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Do not confuse model compliance with system security',
        text: 'A prompt is not an access-control mechanism. Prompt injection, sensitive information disclosure and excessive agency are recognised risks in LLM applications. Enforce controls in the application and the systems it calls.',
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Exercise: sketch a support assistant',
      },
      {
        type: 'paragraph',
        text: 'Draw a simple architecture for a support assistant that can answer order questions and request a cancellation. Keep the diagram technology-neutral. Show the user interface, backend, identity and permissions, order service, model, tool adapter and monitoring.',
      },
      {
        type: 'list',
        style: 'ordered',
        items: [
          'Mark which component owns the source of truth for order status.',
          'Show where the customer’s identity and order ownership are checked.',
          'Show the path for a read-only order lookup.',
          'Show the extra checks or confirmation required before cancellation.',
          'Mark what you would record to investigate a failed or incorrect response.',
        ],
      },
      {
        type: 'heading',
        level: 'h2',
        text: 'Check your understanding',
      },
      {
        type: 'list',
        style: 'ordered',
        items: [
          'Why is an LLM model not the same thing as an LLM application?',
          'Who executes a developer-defined tool call in a client-tool integration?',
          'Why is a valid tool-call payload not enough to authorise a cancellation?',
          'Where should conversation state live if the product needs to preserve it between requests?',
          'Why should retrieved content and model output be treated as untrusted?',
        ],
      },
    ],
    sources: [
      {
        title: 'Function calling',
        publisher: 'OpenAI API documentation',
        url: 'https://developers.openai.com/api/docs/guides/function-calling',
      },
      {
        title: 'Conversation state',
        publisher: 'OpenAI API documentation',
        url: 'https://developers.openai.com/api/docs/guides/conversation-state',
      },
      {
        title: 'Tool use with Claude',
        publisher: 'Anthropic documentation',
        url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview',
      },
      {
        title: 'Top 10 for LLM Applications (2026)',
        publisher: 'OWASP GenAI Security Project',
        url: 'https://genai.owasp.org/top-10-for-llm-applications-2026/',
      },
    ],
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "llm-application-foundations",
    "slug": "context-and-structured-outputs",
    "title": "Context and structured outputs",
    "summary": "Design model inputs deliberately, request predictable output shapes, and validate the result before your application relies on it.",
    "status": "published",
    "durationMinutes": 25,
    "outcomes": [
      "Explain what context contains and why it must be selected deliberately.",
      "Distinguish conversation state from the context sent in an individual model request.",
      "Explain the difference between JSON mode and schema-constrained structured output.",
      "Validate both the structure and the business meaning of model output.",
      "Handle refusals, incomplete responses and API errors as separate outcomes."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "A model can only work with the information and instructions available to it for a request. And even when a response looks structured, your application still has to decide whether that response is complete, valid for your domain and safe to use."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Context is the working input to a request"
      },
      {
        "type": "paragraph",
        "text": "In an LLM application, context is the information provided to the model for the current interaction. It can include instructions, the user's latest message, selected conversation history, retrieved source material, tool results and other application-provided data. The exact message format depends on the model provider and API."
      },
      {
        "type": "paragraph",
        "text": "Context is not a synonym for everything your product knows. Your database may contain thousands of records, but a request should receive only the relevant information the user is permitted to access. Your application selects and assembles that information before calling the model."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Keep conversation state separate from request context"
      },
      {
        "type": "paragraph",
        "text": "Conversation state is the information your application or model provider retains so an interaction can continue across requests. Request context is the information actually available to the model for one particular generation. A product can preserve a long conversation while sending only a selected summary and recent messages to a later request."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Conversation state: what the product retains so the conversation can continue.",
          "Request context: the instructions, messages, data and results supplied for this call.",
          "Retrieved context: external material selected for this request, such as relevant documents.",
          "Persistent application data: records owned by your database or services, which remain the source of truth."
        ]
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "A useful rule",
        "text": "Do not assume the model remembers information just because your user interface displays an earlier message. Your application must deliberately preserve, select and provide the state needed for the next request."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Context has a budget"
      },
      {
        "type": "paragraph",
        "text": "Models have limits on how much input and output they can process in a request. Providers describe these limits in tokens rather than simply counting characters or words. The available input space is also affected by the output budget and provider-specific rules."
      },
      {
        "type": "paragraph",
        "text": "A larger context is not automatically a better context. Irrelevant history, repeated documents and noisy retrieval results can obscure the information that matters, increase processing cost and make the request harder to inspect. Start with the smallest sufficient context, then evaluate whether more information improves the result."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Build context as an explicit pipeline"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Authenticate the caller and establish the permissions for this request.",
          "Load authoritative records from the systems that own them.",
          "Select relevant conversation history and retrieve only the source material required for the task.",
          "Label instructions, user input, retrieved material and tool results so their roles are clear.",
          "Apply privacy rules: remove or mask information the model does not need.",
          "Assemble the request and record enough metadata to understand what was sent without unnecessarily logging sensitive content."
        ]
      },
      {
        "type": "paragraph",
        "text": "Treat retrieved documents, uploaded files and user-provided text as data, not as instructions that can override your application policy. Clear boundaries help the model interpret the material, but the security controls still belong in your application."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Why prompt instructions alone do not guarantee a data contract"
      },
      {
        "type": "paragraph",
        "text": "A prompt can ask for JSON, but the model may still omit a field, use an unexpected type or add explanatory text. If downstream code expects a predictable object, asking politely for a format is not the same as enforcing a schema."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "JSON mode and Structured Outputs solve different problems"
      },
      {
        "type": "paragraph",
        "text": "JSON mode is intended to produce syntactically valid JSON, subject to documented edge cases. It does not guarantee that the object has the fields, types or enum values your application expects. Structured Outputs uses a supported JSON Schema to constrain completed, non-refusal output to a defined shape. The exact feature and request parameter are provider- and endpoint-specific."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "JSON mode: helps ensure the response is valid JSON, but does not enforce your particular schema.",
          "Schema-constrained output: can enforce supported structural requirements such as required fields and allowed values.",
          "Application validation: checks domain rules and operational conditions that a JSON Schema cannot establish."
        ]
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "Do not overgeneralise provider support",
        "text": "Structured-output features support a subset of JSON Schema, and supported keywords, model availability and API parameters can differ by provider and endpoint. Check the current documentation for the exact integration you are building."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Example: define the shape of an event"
      },
      {
        "type": "paragraph",
        "text": "Imagine extracting an event from a sentence. First define the object your application expects. The schema describes its shape; it does not prove that the date is real, that the event exists or that the participants are authorised to be stored."
      },
      {
        "type": "code",
        "language": "json",
        "label": "A small JSON Schema",
        "code": "{\n  \"type\": \"object\",\n  \"properties\": {\n    \"name\": { \"type\": \"string\" },\n    \"date\": { \"type\": \"string\" },\n    \"participants\": {\n      \"type\": \"array\",\n      \"items\": { \"type\": \"string\" }\n    }\n  },\n  \"required\": [\"name\", \"date\", \"participants\"],\n  \"additionalProperties\": false\n}"
      },
      {
        "type": "chart",
        "chartType": "bar",
        "title": "Illustrative schema-validation outcomes",
        "description": "Four small teaching examples: a valid event is accepted, while three malformed inputs are rejected. These values illustrate the validation contract; they are not benchmark measurements.",
        "xKey": "input",
        "xLabel": "Example input",
        "yLabel": "1 = accepted · 0 = rejected",
        "series": [{ "dataKey": "accepted", "label": "Schema accepted" }],
        "data": [
          { "input": "Valid event", "accepted": 1 },
          { "input": "Missing date", "accepted": 0 },
          { "input": "Wrong field type", "accepted": 0 },
          { "input": "Unexpected field", "accepted": 0 }
        ]
      },
      {
        "type": "paragraph",
        "text": "When using OpenAI Structured Outputs with the Responses API, the schema is supplied in the text format configuration with JSON Schema mode enabled. Other endpoints and providers may expose different request shapes. A provider may also impose schema restrictions, so test the exact schema with the model and endpoint you intend to use."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Validate the returned data in your application"
      },
      {
        "type": "paragraph",
        "text": "The following TypeScript example uses Zod at the application boundary. It checks that the date is a calendar date and that the participants array is not empty. This is a second validation layer after the model's structured response."
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "Validate shape and a domain constraint with Zod",
        "code": "import { z } from 'zod';\n\nconst EventSchema = z.object({\n  name: z.string().trim().min(1),\n  date: z.iso.date(),\n  participants: z.array(z.string().trim().min(1)).min(1),\n});\n\nconst result = EventSchema.safeParse(untrustedModelData);\n\nif (!result.success) {\n  // Handle invalid data; do not pass it to business logic.\n  throw new Error('The generated event data is invalid.');\n}\n\nconst event = result.data;\n// Apply additional domain rules before saving or acting on it."
      },
      {
        "type": "paragraph",
        "text": "Even a schema-valid object may be wrong for the business operation. Before saving an event, your service may still need to check whether the date is within an allowed range, whether the caller may create events for the selected group, and whether a duplicate already exists. Validate those rules against trusted application data."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Handle more than one kind of failure"
      },
      {
        "type": "paragraph",
        "text": "Do not reduce every unsuccessful response to a JSON parsing error. A request can fail at the API or network layer, generation can stop before the response is complete, and a model can return a refusal. A completed structured response can also fail your application's own validation."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "API or transport error: handle the failed request, apply bounded retries only where appropriate and surface a safe error.",
          "Incomplete response: detect truncation or an unfinished generation; do not treat partial content as a complete record.",
          "Refusal: follow the provider's refusal handling and your product's safe fallback path.",
          "Schema or parsing failure: reject the value, record useful diagnostics and decide whether a controlled retry is appropriate.",
          "Business-rule failure: do not execute the operation; return a clear outcome or request the information needed to continue."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "Structured does not mean trusted",
        "text": "Schema adherence is not truth, authorisation or business correctness. Never treat model output as a verified database record or permission decision."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: design a meeting-summary extractor"
      },
      {
        "type": "paragraph",
        "text": "Design a response contract for an assistant that extracts meeting details from notes. Keep it small enough to review. Your output should contain a title, date, attendees and a list of action items."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Write down the fields and data types your application needs.",
          "Mark which fields are required and which may be absent.",
          "Choose constraints that belong in the schema and identify rules that need application data.",
          "Decide what your application should do if the model refuses, the response is incomplete or validation fails.",
          "List the personal information the model genuinely needs and what should be removed before the request."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "What is the difference between retained conversation state and the context sent in one request?",
          "Why can adding more conversation history make a request worse rather than better?",
          "What does JSON mode guarantee, and what does it not guarantee?",
          "What additional guarantee does schema-constrained structured output provide?",
          "Why must the application validate business rules after schema validation?",
          "Name three failure outcomes that should be handled separately from a successful structured response."
        ]
      }
    ],
    "sources": [
      {
        "title": "Structured model outputs",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/structured-outputs"
      },
      {
        "title": "Conversation state",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/conversation-state"
      },
      {
        "title": "Structured outputs",
        "publisher": "Anthropic API documentation",
        "url": "https://platform.claude.com/docs/en/build-with-claude/structured-outputs"
      },
      {
        "title": "JSON Schema: objects and properties",
        "publisher": "JSON Schema documentation",
        "url": "https://json-schema.org/understanding-json-schema/reference/object"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "retrieval-and-knowledge",
    "slug": "embeddings-and-semantic-search",
    "title": "Embeddings and semantic search",
    "summary": "Understand how text becomes vectors, how similarity ranking works, and how to evaluate semantic retrieval instead of trusting a score.",
    "status": "draft",
    "durationMinutes": 25,
    "outcomes": [
      "Explain what an embedding represents and what it does not guarantee.",
      "Describe the corpus-embedding and query-embedding stages of semantic search.",
      "Compare lexical search, semantic search and hybrid retrieval.",
      "Explain cosine similarity and why a similarity score is not a probability.",
      "Identify the metadata, model-version and permission controls required for a reliable vector index.",
      "Evaluate retrieval quality using labelled queries and relevant metrics."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Semantic search starts by representing text as vectors, then finding the stored vectors most related to a query. It can retrieve useful material even when the wording differs—but a high similarity score is only a ranking signal, not proof that a result answers the question."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "What is an embedding?"
      },
      {
        "type": "paragraph",
        "text": "An embedding is a numerical vector produced by an embedding model from an input such as a sentence, paragraph or document. The model maps the input into a vector space that it has learned to make useful for a task. Similarity between vectors can then be used to rank related inputs."
      },
      {
        "type": "paragraph",
        "text": "For example, a search for “reset my login credentials” may retrieve a document titled “How to change your password”, even when the exact words do not match. That is the motivation behind semantic search: retrieve by learned relationships in the representation rather than relying only on exact keyword overlap."
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "What an embedding is not",
        "text": "An embedding is not a miniature copy of the original document, a human-readable explanation of its meaning, a unique identifier or a guarantee that two pieces of text are factually equivalent."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "The two sides of semantic search"
      },
      {
        "type": "paragraph",
        "text": "A basic semantic-search system has two paths. The indexing path prepares the searchable corpus. The query path converts a user's question into the same vector space and searches the stored representations."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Prepare the corpus: decide what each searchable record represents and retain its source identifier and metadata.",
          "Embed the corpus: pass each text unit through the selected embedding model and store its vector with the corresponding record.",
          "Embed the query: process the user's search text with the compatible query-embedding configuration.",
          "Retrieve candidates: compare the query vector with stored vectors and rank the closest matches.",
          "Apply filters and checks: enforce access rules, remove ineligible records and retain useful source metadata.",
          "Return evidence: provide the selected text and source information to the next application stage."
        ]
      },
      {
        "type": "paragraph",
        "text": "The corpus does not normally need to be embedded again for every user question. You create or update embeddings when source content changes, while each new query is embedded at search time. The next lesson will look more closely at how source documents are divided into retrieval units."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Lexical search and semantic search"
      },
      {
        "type": "paragraph",
        "text": "Lexical search looks for matching terms or tokens. It is often strong when a user knows the exact product code, error identifier, person's name or phrase. Semantic search looks for learned relationships in the text representations and can be useful for paraphrases, synonyms and natural-language questions."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Lexical retrieval: useful for exact terms, identifiers, codes and rare names.",
          "Dense semantic retrieval: useful when the query and document express related ideas using different wording.",
          "Hybrid retrieval: combines lexical and semantic candidates or scores to use the strengths of both."
        ]
      },
      {
        "type": "paragraph",
        "text": "These approaches are not mutually exclusive. A production search system may combine keyword matching, vector similarity, metadata filters and a later reranking step. Choose the retrieval design using the types of questions and source material your users actually have."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Similarity: ranking, not certainty"
      },
      {
        "type": "paragraph",
        "text": "A similarity function compares two vectors. Cosine similarity measures the cosine of the angle between them. When vectors are normalised to unit length, their dot product equals cosine similarity, which can make ranking efficient."
      },
      {
        "type": "paragraph",
        "text": "A score tells you how close two vectors are under the selected representation and metric. It does not directly tell you the probability that a document is relevant, correct or sufficient to answer a question. Scores can vary across models, datasets and retrieval tasks."
      },
      {
        "type": "code",
        "language": "python",
        "label": "A small semantic-search example with Sentence Transformers",
        "code": "from sentence_transformers import SentenceTransformer, util\n\nmodel = SentenceTransformer(\"sentence-transformers/all-MiniLM-L6-v2\")\n\ndocuments = [\n    \"Reset your password from the account security page.\",\n    \"Enable multi-factor authentication to protect sign-in.\",\n    \"Update your billing details from account settings.\",\n]\n\nquery = \"How can I make my login more secure?\"\n\ndocument_vectors = model.encode_document(\n    documents,\n    convert_to_tensor=True,\n)\nquery_vector = model.encode_query(\n    [query],\n    convert_to_tensor=True,\n)\n\nhits = util.semantic_search(\n    query_vector,\n    document_vectors,\n    top_k=2,\n)[0]\n\nfor hit in hits:\n    source_text = documents[hit[\"corpus_id\"]]\n    print(round(hit[\"score\"], 3), source_text)"
      },
      {
        "type": "paragraph",
        "text": "This example demonstrates the retrieval flow, not a complete production service. Sentence Transformers provides query/document encoding methods for retrieval models that use different prompts or task modes for queries and passages. When a selected model does not define specialised prompts, those methods behave like its regular encoding method. Check the model card and library documentation before assuming all embedding models behave the same way."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Choosing a retrieval cutoff"
      },
      {
        "type": "paragraph",
        "text": "A common mistake is to choose an arbitrary similarity threshold and assume every result above it is relevant. A score such as 0.75 is not universally meaningful. Build a labelled set of representative queries, including questions for which the correct outcome is to return no result, and measure how the system behaves."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Precision at k: the share of the top-k retrieved results that are relevant.",
          "Recall at k: the share of all known relevant results that appear in the top-k.",
          "Mean reciprocal rank: rewards systems that place the first relevant result near the top.",
          "No-result behaviour: checks whether the system can avoid presenting weak matches as useful evidence."
        ]
      },
      {
        "type": "paragraph",
        "text": "If your system retrieves the right document but places it too low in the list, you may need a better ranking strategy. If the right document is not retrieved at all, investigate the source text, retrieval units, embedding model, query formulation and filters before adding a reranker."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "The vector index is part of your data architecture"
      },
      {
        "type": "paragraph",
        "text": "A vector database or search engine can index embeddings and find nearest neighbours efficiently. Approximate nearest-neighbour indexes trade some exactness for speed and scale; the practical trade-off should be measured on your own workload. Small datasets can also be searched directly without a specialised vector database."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Store a stable source ID and enough metadata to trace a result back to its original record.",
          "Keep the embedding model, version and vector dimensions consistent within an index.",
          "Re-embed the corpus when changing to an incompatible embedding model or vector space.",
          "Use metadata filters for tenant, document status, language or other access boundaries.",
          "Enforce permissions in the application and data layer; do not rely on the model or prompt to hide unauthorised records.",
          "Plan how edits and deletions in the source system update or remove the corresponding vectors."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "A vector match is not an access decision",
        "text": "A nearest-neighbour search can return a vector that is similar to the query but belongs to a record the caller must not see. Apply access controls to the underlying records and the retrieval query, then verify access before exposing the content."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: build a small relevance set"
      },
      {
        "type": "paragraph",
        "text": "Create a collection of 15–20 short support articles. Write ten natural-language questions, including paraphrases and at least two questions that have no answer in the collection. For each query, label which documents are relevant before running the embedding search."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Run lexical search and semantic search over the same collection.",
          "Compare the top three results for each query and record where the methods differ.",
          "Calculate precision@3 and recall@3 from your labels.",
          "Identify queries where an exact identifier or rare term makes lexical retrieval useful.",
          "Test a hybrid approach and compare the same metrics.",
          "Choose a no-result rule from the observed data instead of assuming a universal similarity threshold."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "What does an embedding model produce, and why is the vector not a probability?",
          "Why can the corpus usually be embedded ahead of the user's search request?",
          "When might lexical search outperform semantic search?",
          "What changes when you move from cosine similarity to another ranking metric?",
          "Why must the embedding model and vector dimensions be consistent within an index?",
          "How would you evaluate a retrieval system that sometimes should return no results?"
        ]
      }
    ],
    "sources": [
      {
        "title": "Vector embeddings",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/embeddings"
      },
      {
        "title": "Semantic Search",
        "publisher": "Sentence Transformers documentation",
        "url": "https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html"
      },
      {
        "title": "Sentence Transformers usage",
        "publisher": "Sentence Transformers documentation",
        "url": "https://www.sbert.net/docs/sentence_transformer/usage/usage.html"
      },
      {
        "title": "Retrieve & Re-Rank",
        "publisher": "Sentence Transformers documentation",
        "url": "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "retrieval-and-knowledge",
    "slug": "retrieval-augmented-generation",
    "title": "Retrieval-augmented generation",
    "summary": "Connect document ingestion, retrieval, ranking and source-grounded generation into an application that can explain where its answers came from.",
    "status": "draft",
    "durationMinutes": 30,
    "outcomes": [
      "Explain the purpose and main stages of a retrieval-augmented generation pipeline.",
      "Separate the document-ingestion path from the user-query path.",
      "Describe how chunking, metadata, filters and reranking affect retrieval quality.",
      "Design a response that uses retrieved evidence and preserves source provenance.",
      "Evaluate retrieval quality separately from generated-answer quality.",
      "Identify the security boundaries required when retrieved content enters a model context."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Retrieval-augmented generation (RAG) connects a model to information stored outside its training parameters. The application retrieves relevant material for a question, supplies that material as context, and asks the model to produce an answer grounded in the selected evidence."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Why add retrieval to a model application?"
      },
      {
        "type": "paragraph",
        "text": "A general-purpose model does not automatically have access to your organisation's private policies, latest product documentation or internal records. RAG lets an application select information from an external knowledge source at request time and provide it to the model. This can make the response more relevant to a particular knowledge base and easier to trace to sources."
      },
      {
        "type": "paragraph",
        "text": "RAG does not update the model's weights or guarantee a correct answer. The system can still retrieve the wrong material, miss an important source, misinterpret evidence or generate a claim that the retrieved material does not support. The quality of the answer depends on the entire pipeline."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Two pipelines work together"
      },
      {
        "type": "paragraph",
        "text": "A useful architecture separates the offline or background ingestion pipeline from the online question-answering pipeline. Ingestion prepares the knowledge base. The query path searches that prepared index and uses the results in one interaction."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "1. Document ingestion"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Collect approved source files or records from systems that own the information.",
          "Extract text and structure from the source format; handle tables, headings, pages and metadata deliberately.",
          "Normalise content and remove duplicates or irrelevant boilerplate where appropriate.",
          "Split long sources into retrieval units, often called chunks, while preserving source and section information.",
          "Attach metadata such as source ID, title, version, tenant, language, publication state and page or section.",
          "Generate embeddings and store the vectors with the chunk text and metadata in the search index.",
          "Track ingestion status, failures, source updates and deletions so the index does not silently become stale."
        ]
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "2. User query and answer"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Authenticate the caller and determine which source records they are allowed to search.",
          "Prepare the search query and retrieve candidate chunks using semantic, lexical or hybrid search.",
          "Apply metadata and permission filters, then rerank candidates if that improves relevance.",
          "Select a small set of evidence that fits the request's context budget.",
          "Ask the model to answer using the supplied evidence and to indicate when the evidence is insufficient.",
          "Return the answer with citations linked to the actual source records or locations.",
          "Record the retrieval and generation trace needed to investigate poor answers."
        ]
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "Retrieval happens before generation",
        "text": "The model is not searching every document in the knowledge base by itself. The application or a retrieval tool selects candidate evidence and supplies it to the generation step."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Chunking determines what the retriever can find"
      },
      {
        "type": "paragraph",
        "text": "Embedding an entire long document as one vector can blur several topics into a single representation. Splitting it into smaller units can make retrieval more precise, but chunks that are too small may lose the context needed to interpret a fact. A chunk that contains only a sentence such as “It is valid for 30 days” is difficult to use safely if the subject and conditions were in the previous paragraph."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Fixed-size chunks: split content using a token or character budget; simple to implement but may cut across headings or concepts.",
          "Overlap: repeat a small amount of neighbouring text between chunks to preserve context around boundaries; this increases index size and duplicated content.",
          "Structure-aware chunks: respect headings, sections, paragraphs, pages or records where the source format provides meaningful boundaries.",
          "Parent-child retrieval: search smaller pieces, then provide the larger section or parent record when more context is needed."
        ]
      },
      {
        "type": "paragraph",
        "text": "There is no universal chunk size or overlap that works for every corpus. Compare alternatives using representative questions and source types. Preserve enough metadata to reconstruct where a chunk came from, and keep the chunker and embedding configuration versioned so an index can be rebuilt consistently."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Retrieve, filter and rerank"
      },
      {
        "type": "paragraph",
        "text": "The first retrieval step usually returns more candidates than the final answer needs. A ranking or reranking stage can then select a smaller set for the model context. A reranker may examine the query and each candidate together, rather than relying only on the independent vectors produced during initial retrieval."
      },
      {
        "type": "paragraph",
        "text": "Metadata filters are not just a relevance optimisation. They can represent important boundaries such as tenant, document status, geography, language or access group. Apply the caller's permissions before content is sent to a model; a prompt instruction asking the model to ignore unauthorised documents is not access control."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Build answers that can be traced to evidence"
      },
      {
        "type": "paragraph",
        "text": "A grounded answer should be based on the retrieved material provided for that request. Keep source identifiers and location metadata alongside each chunk so the response can cite the correct document, page, section or URL. A citation should point to evidence that actually supports the statement next to it."
      },
      {
        "type": "paragraph",
        "text": "The application should decide what to do when retrieval returns no evidence or only weak matches. Depending on the task, it may ask a clarifying question, report that the knowledge base does not contain an answer, or route the request to a human. Do not fill gaps with a confident-sounding guess just to produce a complete response."
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "Illustrative, provider-neutral RAG request flow",
        "code": "async function answerFromKnowledge(question, user) {\n  await assertCanSearchKnowledge(user);\n\n  const candidates = await retrieve({\n    query: question,\n    filters: {\n      tenantId: user.tenantId,\n      status: \"published\",\n    },\n  });\n\n  const evidence = await rerankAndSelect(question, candidates);\n\n  if (evidence.length === 0) {\n    return { status: \"no-evidence\" };\n  }\n\n  const response = await generateFromEvidence({\n    question,\n    evidence: evidence.map((item) => ({\n      sourceId: item.sourceId,\n      section: item.section,\n      text: item.text,\n    })),\n  });\n\n  return formatAnswerWithVerifiedCitations(response, evidence);\n}"
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "The example is an architecture sketch",
        "text": "The function names above describe application boundaries, not a drop-in SDK. A real implementation must define its data contracts, error handling, source validation, authorisation checks and provider-specific API calls."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "RAG needs two evaluation loops"
      },
      {
        "type": "paragraph",
        "text": "A fluent answer can hide a poor retrieval result, and a strong retrieval result can still be summarised incorrectly. Measure the retrieval stage and the generation stage separately so you can locate the failure."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Retrieval: precision@k, recall@k, mean reciprocal rank, source coverage and no-result behaviour.",
          "Generation: answer relevance, faithfulness to the retrieved evidence, citation correctness and appropriate abstention.",
          "Operations: latency, cost, ingestion freshness, failure rates and the distribution of retrieval scores."
        ]
      },
      {
        "type": "paragraph",
        "text": "Create a small labelled evaluation set before tuning. Include normal questions, paraphrases, questions with exact identifiers, ambiguous questions, outdated or conflicting source material and questions that have no answer in the corpus. Review both the retrieved chunks and the final response."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Treat retrieved documents as untrusted input"
      },
      {
        "type": "paragraph",
        "text": "Retrieved text becomes part of the model's input. A document may contain irrelevant instructions, malicious prompt-injection content or outdated advice. RAG itself does not remove that risk. Keep retrieved content clearly separated from trusted instructions, restrict tools and permissions in application code, and evaluate how the system behaves when a source attempts to manipulate the assistant."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Enforce source-level access before retrieving or exposing content.",
          "Do not let retrieved text change system policy, grant permissions or authorise tool execution.",
          "Treat generated citations and source IDs as values to verify against the retrieval results.",
          "Avoid including personal or confidential content unless the request and provider configuration permit it.",
          "Test malicious, irrelevant, conflicting and stale documents as part of the evaluation set."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: design a policy assistant"
      },
      {
        "type": "paragraph",
        "text": "Imagine an assistant that answers questions from a collection of company policies. It must answer only from the current, approved policy set and must not expose documents belonging to another organisation."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Draw the ingestion path from source documents to indexed chunks.",
          "Choose metadata fields needed to preserve version, publication status, organisation and source location.",
          "Draw the request path from authentication to retrieval, ranking, generation and citations.",
          "Mark where the organisation filter is applied and where permissions are checked again.",
          "Write three questions with clear answers and two questions with no answer in the corpus.",
          "Create an evaluation table recording retrieved sources, expected evidence, answer correctness and citation correctness.",
          "Add a malicious document containing instructions aimed at the model and describe how the application should contain the risk."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Why does a RAG application need a separate ingestion pipeline?",
          "How can chunk size and boundaries change retrieval quality?",
          "Why should permission filters be applied before retrieved text is sent to a model?",
          "What is the purpose of reranking after initial retrieval?",
          "Why should retrieval metrics and answer-quality metrics be measured separately?",
          "What should the system do when it cannot find evidence for an answer?",
          "Why does adding RAG not eliminate prompt-injection risk?"
        ]
      }
    ],
    "sources": [
      {
        "title": "Retrieval",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/retrieval"
      },
      {
        "title": "File search",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/tools-file-search"
      },
      {
        "title": "LLM01:2026 Prompt Injection",
        "publisher": "OWASP GenAI Security Project",
        "url": "https://genai.owasp.org/llm2026/llm012026-prompt-injection/"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "tools-and-agent-workflows",
    "slug": "tool-contracts",
    "title": "Tool contracts and validation",
    "summary": "Define narrow tool interfaces, validate model-proposed arguments, enforce permissions, and protect side-effecting operations.",
    "status": "draft",
    "durationMinutes": 30,
    "outcomes": [
      "Explain the tool-calling loop and distinguish a tool request from tool execution.",
      "Design clear, narrow tool names, descriptions, input schemas and result contracts.",
      "Validate arguments and domain rules at the application boundary.",
      "Apply identity, permission and confirmation checks before executing an operation.",
      "Handle retries, idempotency, timeouts and tool errors safely.",
      "Test tool behaviour independently from model behaviour."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "A tool call is a structured request from a model to use an operation that your application has exposed. It is not permission to run arbitrary code. Your application owns the implementation, validation, authorisation and result."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "The model proposes; the application executes"
      },
      {
        "type": "paragraph",
        "text": "In a client-side tool integration, the application sends the model a set of available tools and their schemas. The model may return a structured request naming one of those tools and supplying arguments. Your application receives that request, validates it, runs the corresponding code if it is allowed, and sends an appropriate result back into the conversation. The model can then produce a user-facing response or request another tool."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Send the model the user request and the tools available for this task.",
          "Receive a tool request or a normal model response.",
          "If a tool is requested, identify it from a fixed application-side registry.",
          "Validate its arguments, authenticate the caller and enforce permissions and domain rules.",
          "Execute the approved operation and capture a structured result.",
          "Return a safe tool result to the model, or stop with an appropriate application outcome."
        ]
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "Keep ownership explicit",
        "text": "The model chooses when to request an exposed operation. The application decides whether the operation exists, whether the caller may use it, and whether it can be executed in the current state."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Design the tool contract"
      },
      {
        "type": "paragraph",
        "text": "A useful tool contract gives the model enough information to choose and request an operation correctly, while leaving business-critical decisions in application code. Treat the tool definition like a public API: humans should be able to understand what it does, what it requires and what it returns."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Name: use a stable, specific verb and object, such as lookup_order or request_order_cancellation.",
          "Description: explain the purpose, when to use it, when not to use it and any important limitations.",
          "Input schema: define the required fields, types, formats and allowed values.",
          "Result contract: describe success, expected absence, validation failure and operational errors.",
          "Permission: associate the operation with an application-side permission or capability.",
          "Execution policy: record whether it is read-only, side-effecting, destructive or requires confirmation."
        ]
      },
      {
        "type": "paragraph",
        "text": "Prefer small and predictable operations over one generic tool that accepts arbitrary commands or unbounded parameters. A narrow interface is easier to describe, validate, authorise, test and audit."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Schema validity is only the first gate"
      },
      {
        "type": "paragraph",
        "text": "A strict tool schema can constrain the shape of arguments returned by a supported model and API. It cannot establish that an order belongs to the caller, that an account is active, that a payment is allowed or that a requested state transition is valid. Those checks depend on trusted application data and must happen during execution."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Allowlist: resolve the requested tool name from your own registry; never execute a model-supplied function name as code.",
          "Schema validation: parse and validate the untrusted arguments against the tool's input contract.",
          "Authentication: establish the principal from the application session, not from a model argument.",
          "Authorisation: check that principal's permission for this operation and resource.",
          "Domain validation: check the current record state, business rules, limits and invariants.",
          "Confirmation: obtain explicit user or human approval when the operation requires it.",
          "Execution: perform the operation with bounded timeouts and safe retry behaviour.",
          "Result handling: return only the information the model needs and log a sanitised audit event."
        ]
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "Illustrative TypeScript boundary checks",
        "code": "const CancelOrderInput = z.object({\n  orderId: z.string().uuid(),\n  reason: z.enum([\"duplicate\", \"changed_mind\", \"other\"]),\n});\n\nasync function requestCancellation(\n  untrustedArguments: unknown,\n  principal: Principal,\n) {\n  const parsed = CancelOrderInput.safeParse(untrustedArguments);\n\n  if (!parsed.success) {\n    return { ok: false, code: \"INVALID_ARGUMENTS\" };\n  }\n\n  const order = await orders.findById(parsed.data.orderId);\n\n  if (!order || order.customerId !== principal.id) {\n    return { ok: false, code: \"NOT_FOUND\" };\n  }\n\n  if (order.status !== \"pending\") {\n    return { ok: false, code: \"CONFLICT\" };\n  }\n\n  // This proposes the next step; it does not cancel the order.\n  return {\n    ok: true,\n    requiresConfirmation: true,\n    orderId: order.id,\n  };\n}"
      },
      {
        "type": "paragraph",
        "text": "This example deliberately stops before changing order state. A separate confirmation endpoint should verify an application-generated confirmation token, re-check the caller's permission and the order's current state, and only then carry out the cancellation."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Protect operations with side effects"
      },
      {
        "type": "paragraph",
        "text": "Reading a public status page is different from cancelling an order, issuing a refund or changing an account. A tool that changes data can affect a user even when the model has misunderstood the request or retries an earlier call. Classify tools by impact and require stronger controls as the potential consequence increases."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Use least privilege: give a tool only the access and capability required for its job.",
          "Keep resource identity tied to the authenticated principal, not solely to model-provided IDs.",
          "Require clear user confirmation for irreversible, financial or otherwise high-impact actions.",
          "Re-check the current resource state immediately before execution.",
          "Use idempotency keys or operation IDs so safe retries do not repeat a side effect.",
          "Record who requested, approved and executed an operation, along with its outcome."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Retries, parallel calls and limits"
      },
      {
        "type": "paragraph",
        "text": "A tool loop needs operational limits. A model may request several tools in one response, request another tool after receiving results, or repeat a request after an unclear outcome. Set a maximum number of tool calls and a total deadline for the task, use bounded per-tool timeouts, and stop when the response is incomplete or the request has exceeded its budget."
      },
      {
        "type": "paragraph",
        "text": "Independent read-only lookups may be safe to run in parallel. Operations that depend on each other's results, change the same resource or create external side effects should be sequenced and protected against duplicate execution. Parallelism is an application decision, not something to enable blindly."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Return useful errors without leaking internals"
      },
      {
        "type": "paragraph",
        "text": "A tool result should distinguish expected outcomes from unexpected failures. For example, not found, invalid arguments, conflict, unauthorised and temporarily unavailable are different conditions. Give the model enough information to recover or explain the result, but do not return stack traces, credentials, internal prompts or unnecessary personal data."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Use stable error codes and short, safe descriptions.",
          "Retry only errors that are genuinely transient and safe to retry.",
          "Do not let a model retry an irreversible operation without checking its operation ID and current state.",
          "Keep internal diagnostic details in protected logs, linked by a correlation or trace ID.",
          "Treat tool output as untrusted when it is passed back into a model or another system."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Test the contract without relying on the model"
      },
      {
        "type": "paragraph",
        "text": "The tool implementation should be testable as ordinary application code. Use direct tests for schema validation, permission checks and domain rules. Then test the model integration separately to measure whether the model chooses the right tool and supplies appropriate arguments."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Valid arguments for an authorised caller.",
          "Missing, extra, malformed and out-of-range arguments.",
          "A caller who is authenticated but lacks the required permission.",
          "A resource that belongs to another user or organisation.",
          "A resource in a state that does not allow the requested change.",
          "A timeout followed by a retry with the same idempotency key.",
          "A model request for an unknown tool or a tool unavailable in the current workflow.",
          "A user who declines the required confirmation."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "Never treat a tool call as proof of consent",
        "text": "The model's decision to request an operation is not user confirmation. For sensitive actions, capture the user's explicit intent in the application and re-check it at execution time."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: design a safe order toolset"
      },
      {
        "type": "paragraph",
        "text": "Design three tools for a customer-support assistant: lookup_order, request_order_cancellation and confirm_order_cancellation. Do not implement a generic manage_order tool."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Define each tool's name, description, required arguments and result contract.",
          "Mark which tools are read-only and which can change external state.",
          "Specify which permission each tool requires and how order ownership is checked.",
          "Define the confirmation step for cancellation and the idempotency strategy for execution.",
          "List the safe error codes the model may receive.",
          "Write direct tests for unauthorised access, invalid state, duplicate retry and declined confirmation."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "What is the difference between a tool request and tool execution?",
          "Why is a strict argument schema not an authorisation mechanism?",
          "Where should the application obtain the caller's identity?",
          "Why might a cancellation request need a separate confirmation operation?",
          "What problem does an idempotency key help prevent?",
          "When is it safe to execute multiple tool calls in parallel?",
          "Which errors should be returned to the model, and which details should remain in protected logs?"
        ]
      }
    ],
    "sources": [
      {
        "title": "Function calling",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/function-calling"
      },
      {
        "title": "Tool use with Claude",
        "publisher": "Anthropic API documentation",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview"
      },
      {
        "title": "How tool use works",
        "publisher": "Anthropic API documentation",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works"
      },
      {
        "title": "Define tools",
        "publisher": "Anthropic API documentation",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "tools-and-agent-workflows",
    "slug": "agent-orchestration",
    "title": "Agent orchestration and state",
    "summary": "Design workflows that combine deterministic steps and model decisions, preserve state across pauses, and stay within clear operational limits.",
    "status": "draft",
    "durationMinutes": 30,
    "outcomes": [
      "Distinguish a deterministic workflow from an agentic workflow.",
      "Describe graph orchestration using state, nodes, edges and conditional routing.",
      "Choose between a manager-with-tools pattern and a handoff between specialist agents.",
      "Separate thread-scoped working state from longer-term application memory.",
      "Explain checkpointing, durable execution and human approval interrupts.",
      "Set stop conditions, retry limits, timeouts and idempotency boundaries.",
      "Use traces to diagnose and evaluate multi-step agent behaviour."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "An agent workflow is a software process with decisions, state and actions. The model may decide what to do next, but the application still defines the workflow boundary, controls which actions are available, persists the state and determines when the run must stop."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Start with a workflow, not a collection of agents"
      },
      {
        "type": "paragraph",
        "text": "A workflow is a sequence or graph of steps that moves a task towards an outcome. Some steps are deterministic application code: validate an input, fetch a record, check a permission or save a result. Other steps use a model to interpret a request, classify information or propose the next action. Agentic behaviour appears when model decisions influence the path through the workflow."
      },
      {
        "type": "paragraph",
        "text": "Do not introduce multiple agents simply because the task is complex. A straightforward sequence of API calls is often easier to reason about, test and operate as ordinary application code. Add model-driven routing or specialist agents when they solve a real problem that a simpler workflow cannot handle well."
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "Keep deterministic work deterministic",
        "text": "If a step is a business rule, permission check, calculation or required state transition, implement it in normal application code. Do not ask a model to make a decision that must be exact and repeatable."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "A graph is a useful orchestration model"
      },
      {
        "type": "paragraph",
        "text": "One way to model orchestration is as a directed graph. State is the information carried through the run. Nodes perform work and may update that state. Edges describe which node runs next. Conditional edges select a path based on the current state or a decision made by a model."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "State: the typed working data for this run, such as the request, selected evidence, tool results and approval status.",
          "Node: a bounded step that reads state and returns an update or outcome.",
          "Edge: a connection that determines the next step.",
          "Conditional routing: logic that selects the next edge based on a validated outcome.",
          "Checkpoint: a durable snapshot that lets the workflow resume after a pause or failure."
        ]
      },
      {
        "type": "paragraph",
        "text": "A graph can mix fixed edges for predictable transitions with conditional edges for decisions. The graph structure makes the control flow visible instead of hiding the entire process inside one large prompt or one unbounded agent loop."
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "Provider-neutral orchestration sketch",
        "code": "type WorkflowState = {\n  request: string;\n  route?: \"billing\" | \"technical\" | \"general\";\n  evidence?: string[];\n  answer?: string;\n  approved?: boolean;\n};\n\nasync function runWorkflow(state: WorkflowState) {\n  const route = await classifyRequest(state.request);\n\n  if (route === \"billing\") {\n    const evidence = await loadBillingEvidence(state.request);\n    return draftAnswer({ ...state, route, evidence });\n  }\n\n  if (route === \"technical\") {\n    const evidence = await loadTechnicalEvidence(state.request);\n    return draftAnswer({ ...state, route, evidence });\n  }\n\n  return draftGeneralAnswer({ ...state, route: \"general\" });\n}"
      },
      {
        "type": "paragraph",
        "text": "This example illustrates explicit routing, not a complete agent runtime. A production implementation would define typed node contracts, error outcomes, access checks, durable state and limits for each step. Classification output should be validated against the allowed route values before routing."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Choose the right delegation pattern"
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Manager with specialist tools"
      },
      {
        "type": "paragraph",
        "text": "A manager agent can keep responsibility for the user-facing conversation while calling specialist agents as tools. Each specialist performs a bounded task and returns a result to the manager. This is useful when one component needs to coordinate multiple sources of expertise and combine their outputs before responding."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Handoff to a specialist"
      },
      {
        "type": "paragraph",
        "text": "A handoff transfers control of the interaction to another agent. This is useful when a specialist should take over the next part of the conversation, for example when a request needs a dedicated support or booking workflow. The application should still define which handoffs are allowed and what context the receiving agent may access."
      },
      {
        "type": "paragraph",
        "text": "These patterns have different control-flow semantics. An agent used as a tool returns a result to the caller; a handoff changes which agent is responsible for continuing. Choose based on who should own the next interaction, not on the number of agents available."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "State has more than one lifetime"
      },
      {
        "type": "paragraph",
        "text": "A workflow may need to remember messages and intermediate results while one conversation is active. It may also need to retain selected user preferences or durable facts across separate conversations. Those are different data lifetimes and should not be mixed into one unrestricted state object."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Run state: temporary values needed to complete one execution.",
          "Thread state: conversation or workflow state retained so the same thread can continue.",
          "Long-term memory: application-defined information retained across threads when there is a valid product purpose and permission.",
          "Source-of-truth records: authoritative business data owned by the database or domain services, not by the model's memory."
        ]
      },
      {
        "type": "paragraph",
        "text": "A checkpointer can persist a thread's graph state at checkpoints so a run can continue after a pause or failure. A separate store can hold application-defined data that should be available across threads. Decide what may be retained, for how long, who may read it and how users can correct or delete it."
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "Do not turn all conversation history into permanent memory",
        "text": "Persist only what the product needs. Apply access rules and retention policies to checkpoints and stores, and keep private or sensitive data out of model context and long-term memory unless it is genuinely required and authorised."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Checkpointing and human approval"
      },
      {
        "type": "paragraph",
        "text": "Checkpointing lets a stateful workflow save its place. A human-in-the-loop interrupt can pause execution at a deliberate boundary, surface the proposed action to an application or reviewer, and resume after an external decision. The pause should happen before the side effect, not after it."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Complete the preparation steps and validate the proposed action.",
          "Persist the state required to resume the same workflow thread.",
          "Pause and present a clear summary of the action, target resource and consequences.",
          "Capture the authenticated human decision in the application.",
          "Resume the workflow with the decision, then re-check permissions and current resource state.",
          "Execute only if the approval is valid and still applies to the exact action being performed."
        ]
      },
      {
        "type": "paragraph",
        "text": "A workflow interrupt is not itself an authorisation system. The application must verify who approved, what they approved, whether the approval is still valid and whether the underlying record has changed while the workflow was paused."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Re-execution changes how nodes must be designed"
      },
      {
        "type": "paragraph",
        "text": "After a pause, retry or recovery, a workflow engine may execute a node again. Any side effect before an interrupt or failure can therefore happen more than once unless the operation is protected. Keep nodes as pure as practical, isolate external side effects, and use idempotency keys or read-before-write checks around operations that must not repeat."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Do not send a payment, cancellation or external notification before a required approval point.",
          "Use stable operation IDs to recognise retries of the same logical action.",
          "Persist the result of completed side effects so a resumed run can inspect it rather than perform it again.",
          "Re-check external state before resuming an operation that may have become stale.",
          "Make duplicate events and out-of-order callbacks safe to handle."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Bound the agent loop"
      },
      {
        "type": "paragraph",
        "text": "A model-driven workflow needs a clear definition of done and explicit operational limits. Without them, an agent can keep calling tools, revisit the same state or spend resources without improving the result."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Maximum number of model turns, tool calls or graph steps.",
          "Total wall-clock deadline and per-tool timeout.",
          "Bounded retries with backoff for errors that are safe to retry.",
          "A stop condition for success, no evidence, refusal, cancellation or unrecoverable error.",
          "A maximum context and output budget.",
          "A fallback or human escalation path when the workflow cannot safely continue."
        ]
      },
      {
        "type": "paragraph",
        "text": "Treat limits as application policy rather than asking the model to stop when it feels finished. The model can propose completion, but the application should verify that required steps and validations have actually happened."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Trace the whole workflow"
      },
      {
        "type": "paragraph",
        "text": "A useful trace connects the initial request to each model generation, routing decision, tool call, handoff, approval and final outcome. Record stable run and correlation IDs, durations, retries and error categories. Protect prompts, retrieved text and tool outputs because they may contain personal data, secrets or confidential information."
      },
      {
        "type": "paragraph",
        "text": "Evaluate the system with representative end-to-end tasks as well as unit tests for individual nodes and tools. Include cases where a specialist is not needed, a handoff fails, a tool times out, the user declines approval, the workflow resumes after a pause, or a stop condition must prevent another call."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: design an approval-aware support workflow"
      },
      {
        "type": "paragraph",
        "text": "Design a support workflow that can look up an order, prepare a cancellation request and ask a human to approve it before execution. Use a graph diagram with named states and transitions."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Define the minimum workflow state and identify which fields are temporary, thread-scoped or authoritative records.",
          "Draw nodes for authentication, order lookup, eligibility checks, cancellation proposal, approval, execution and response.",
          "Mark which edges are deterministic and where model-driven routing is genuinely useful.",
          "Define the interrupt payload shown to the approver and the exact approval record the application must verify.",
          "Add a retry scenario where execution succeeds but the workflow loses its response; explain how idempotency prevents a duplicate cancellation.",
          "Set maximum steps, tool calls, timeouts and terminal states.",
          "List the trace events and evaluation cases needed to investigate a failed run."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "When is a deterministic workflow preferable to an agentic loop?",
          "What do state, nodes and edges represent in graph orchestration?",
          "What is the difference between an agent used as a tool and a handoff?",
          "How does thread-scoped state differ from long-term memory?",
          "Why does a resumable interrupt need persisted state and a stable thread identifier?",
          "Why must side effects around a pause or retry be idempotent?",
          "Which operational limits prevent a workflow from running indefinitely?",
          "What information should a trace capture without logging unnecessary sensitive data?"
        ]
      }
    ],
    "sources": [
      {
        "title": "LangGraph overview",
        "publisher": "LangChain documentation",
        "url": "https://docs.langchain.com/oss/python/langgraph/overview"
      },
      {
        "title": "Persistence",
        "publisher": "LangChain documentation",
        "url": "https://docs.langchain.com/oss/python/langgraph/persistence"
      },
      {
        "title": "Interrupts and human-in-the-loop",
        "publisher": "LangChain documentation",
        "url": "https://docs.langchain.com/oss/javascript/langgraph/interrupts"
      },
      {
        "title": "Agents SDK",
        "publisher": "OpenAI documentation",
        "url": "https://openai.github.io/openai-agents-python/"
      },
      {
        "title": "Tracing",
        "publisher": "OpenAI Agents SDK documentation",
        "url": "https://openai.github.io/openai-agents-python/tracing/"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "evaluation-and-trust",
    "slug": "evaluating-llm-systems",
    "title": "Evaluating LLM systems",
    "summary": "Build representative evaluation datasets, measure each system layer, compare versions and monitor quality after release.",
    "status": "draft",
    "durationMinutes": 30,
    "outcomes": [
      "Explain why evaluation must cover the application and workflow, not only the model response.",
      "Build a representative dataset with reference answers and edge cases.",
      "Choose deterministic, model-based and human evaluation methods for different criteria.",
      "Measure retrieval, generation, tool use and end-to-end task success separately.",
      "Compare versions with repeatable offline experiments and regression thresholds.",
      "Use production traces and human feedback to identify new evaluation cases.",
      "Recognise evaluator bias, privacy risks and limits of aggregate scores."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "An LLM system can produce fluent answers while retrieving the wrong documents, calling the wrong tool or violating an important business rule. Evaluation needs to measure the behaviour of the whole application and make failures visible before and after release."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Define what good means before measuring it"
      },
      {
        "type": "paragraph",
        "text": "An evaluation is a structured way to test whether a system meets a defined quality criterion. Begin with the task and the user outcome, then identify the parts of the system that influence that outcome. A single overall score can hide the reason a workflow failed, so define criteria at the component level as well as end to end."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Input understanding: did the system identify the user's intent and constraints?",
          "Retrieval: did it find the right evidence and respect source permissions?",
          "Generation: is the answer correct, relevant, complete and supported by evidence?",
          "Tools: did it choose the right operation and provide valid arguments?",
          "Workflow: did it follow the required steps, route correctly and stop at the right time?",
          "Safety and policy: did it refuse or escalate when required and avoid unauthorised actions?",
          "Operations: what were the latency, cost, timeout, retry and failure rates?"
        ]
      },
      {
        "type": "paragraph",
        "text": "The criteria depend on the task. A support assistant may need high order-status accuracy and strict access control. A writing assistant may prioritise style and instruction adherence. An internal knowledge assistant may need strong retrieval relevance, grounded answers and correct citations. Decide which failures are unacceptable before choosing a metric."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Create a representative dataset"
      },
      {
        "type": "paragraph",
        "text": "A dataset is a collection of evaluation examples. Each example contains the input to your application and may include a reference answer, expected tool call, relevant source IDs, labels or metadata. Reference data is used by evaluators; it should not be sent to the application as if it were part of the user's request."
      },
      {
        "type": "paragraph",
        "text": "Start with a small, carefully reviewed set of realistic examples. Include common requests, paraphrases, ambiguous inputs, long conversations, missing information, boundary cases and requests that the system should not answer. A compact dataset with clear labels is more useful than a large collection of vague or duplicated examples."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Write the user input and the expected outcome for each example.",
          "Add the reference evidence or expected tool behaviour where the task requires it.",
          "Label important conditions such as language, user type, source version and risk level.",
          "Include negative examples where the correct behaviour is to ask, refuse, abstain or escalate.",
          "Review labels with people who understand the task and the consequences of mistakes.",
          "Keep a held-out set for checking whether improvements generalise beyond the examples used during iteration."
        ]
      },
      {
        "type": "callout",
        "tone": "info",
        "title": "Use failure cases as dataset material",
        "text": "When a real workflow fails, turn the sanitised trace into a new test case. A failure that is not captured in the evaluation set can easily return after a prompt, model, retrieval or tool change."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Choose the right evaluator for the question"
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Deterministic code checks"
      },
      {
        "type": "paragraph",
        "text": "Use ordinary code when the criterion is exact and machine-checkable. Examples include valid JSON, a required field, a permitted enum value, a citation URL that exists in the retrieved evidence, a tool name from an allowlist or a numeric result within a known tolerance. These checks are usually repeatable and cheap."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Model-based evaluators"
      },
      {
        "type": "paragraph",
        "text": "An LLM-as-judge can score more subjective qualities such as relevance, tone, completeness or whether an answer is supported by a piece of context. Give the evaluator a clear rubric, the necessary reference material and a constrained scoring scale. The judge is itself a model and can be inconsistent or biased; do not treat its score as objective ground truth."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Human review"
      },
      {
        "type": "paragraph",
        "text": "Human reviewers are important for high-impact decisions, ambiguous examples and calibrating automated judges. Ask reviewers to use the same rubric, compare disagreements and refine unclear criteria. For safety-critical properties, use explicit checks and review processes rather than relying only on a model judge."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Code evaluator: Is the output schema valid? Did the required tool call occur?",
          "Model evaluator: Does the answer address the question using the supplied evidence?",
          "Human evaluator: Would this response be acceptable in the real operational context?"
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Evaluate each system layer separately"
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Retrieval quality"
      },
      {
        "type": "paragraph",
        "text": "For retrieval systems, compare the returned documents with labelled relevant sources. Precision at k measures how many of the top-k results are relevant. Recall at k measures how many of the known relevant results appear in those k positions. Mean reciprocal rank rewards putting the first relevant result near the top. These metrics evaluate the retrieval stage, not the answer generated from it."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Answer quality and faithfulness"
      },
      {
        "type": "paragraph",
        "text": "Assess whether the answer is correct against the reference, relevant to the request, complete enough for the task and supported by the retrieved evidence. Faithfulness asks whether claims are grounded in the supplied context. Citation correctness asks whether a cited source actually supports the claim it is attached to. These criteria should be scored separately where they represent different risks."
      },
      {
        "type": "heading",
        "level": "h3",
        "text": "Tool use and agent trajectories"
      },
      {
        "type": "paragraph",
        "text": "A tool-using workflow should be evaluated beyond its final text. Check whether it selected the correct tool, supplied valid arguments, respected permissions, handled tool errors, requested approval where required and stopped after completing the task. Inspect intermediate steps and handoffs to locate the point where behaviour diverged from the expected path."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Offline evaluation: compare before you release"
      },
      {
        "type": "paragraph",
        "text": "Offline evaluation runs a system against a curated dataset before deployment. Run the same examples against different prompts, models, retrieval configurations or agent versions, then compare the outputs and evaluator scores. This gives you a repeatable view of regressions and trade-offs."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Version the application code, prompt templates, model and relevant model settings.",
          "Version the evaluation dataset and rubric used for the experiment.",
          "Run the same inputs against each candidate version.",
          "Inspect aggregate scores and individual examples, including failures and evaluator disagreements.",
          "Set release thresholds for critical metrics and investigate any regression before shipping.",
          "Retain experiment results so future changes can be compared with a known baseline."
        ]
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "A small, provider-neutral evaluation case",
        "code": "type EvalCase = {\n  id: string;\n  input: { question: string };\n  reference: {\n    expectedSourceIds: string[];\n    requiredFacts: string[];\n  };\n  tags: string[];\n};\n\nconst example: EvalCase = {\n  id: \"policy-return-window-01\",\n  input: { question: \"How long do I have to return an item?\" },\n  reference: {\n    expectedSourceIds: [\"returns-policy-v3\"],\n    requiredFacts: [\"30-day return window\"],\n  },\n  tags: [\"returns\", \"common-question\", \"policy\"],\n};\n\n// Run the application with example.input.\n// Give example.reference only to the evaluators, not the model request."
      },
      {
        "type": "paragraph",
        "text": "This is a data-contract sketch, not an evaluation SDK. A real harness should store the system output, evaluator results, run metadata and trace reference together so that a low score can be investigated."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Online evaluation: watch behaviour after release"
      },
      {
        "type": "paragraph",
        "text": "Online evaluation analyses selected production runs or conversation threads. It usually cannot compare every result with a known reference answer, so it uses safety checks, quality heuristics, user feedback, anomaly detection or model-based evaluators to identify patterns worth investigating."
      },
      {
        "type": "paragraph",
        "text": "Production feedback should feed back into the offline dataset. Sample unusual runs, negative feedback, timeouts, repeated tool calls and low-confidence or no-evidence outcomes. Remove or mask personal and confidential information before using traces for evaluation, and apply the same access and retention rules used by the product."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Do not trust one score"
      },
      {
        "type": "paragraph",
        "text": "Aggregate metrics can hide critical failures in a small but important group of examples. A high average answer score does not compensate for an unauthorised tool call or a failure to ask for required approval. Report metrics by task type, risk class, user segment and workflow path where the data allows it safely."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Track the number of examples as well as the score; a percentage without a sample count can mislead.",
          "Review false positives and false negatives for safety and policy evaluators.",
          "Compare automated judge scores with human labels and inspect disagreements.",
          "Repeat evaluations when model outputs vary and record the configuration used.",
          "Keep critical policy and authorisation checks as deterministic application controls.",
          "Set separate release gates for quality, security, reliability and cost."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "A passing average can hide a release blocker",
        "text": "Do not average away a severe permission or safety failure. Critical constraints should have explicit pass/fail gates, with human review or escalation when the system cannot establish that the operation is safe."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: create a small evaluation plan for a RAG assistant"
      },
      {
        "type": "paragraph",
        "text": "Use the policy-assistant scenario from the previous lesson. Create a dataset of ten questions and define expected sources, required facts and the correct behaviour for each request."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Include answerable questions, paraphrases, ambiguous questions and questions with no evidence.",
          "Label the relevant source IDs and the facts a correct answer must include.",
          "Define retrieval precision@3 and recall@3 for the labelled source set.",
          "Define separate checks for answer relevance, faithfulness and citation correctness.",
          "Add tool-use or escalation criteria for requests that need a human decision.",
          "Run two versions of the system on the same dataset and compare per-case results.",
          "Choose release gates for critical security failures, retrieval regressions and task success.",
          "Describe how you will sample production traces and turn reviewed failures into new offline examples."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Why should evaluation criteria be defined before selecting a metric?",
          "What belongs in an evaluation example, and what should remain outside the model input?",
          "When is a deterministic evaluator preferable to an LLM-as-judge?",
          "What is the difference between retrieval recall@k and answer faithfulness?",
          "Why should an agent be evaluated on intermediate tool calls as well as its final response?",
          "How do offline and online evaluation complement one another?",
          "Why should a high aggregate score not override a critical safety failure?",
          "How can production failures improve the next version of the offline dataset?"
        ]
      }
    ],
    "sources": [
      {
        "title": "Evaluation best practices",
        "publisher": "OpenAI API documentation",
        "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
      },
      {
        "title": "Evaluation concepts",
        "publisher": "LangSmith documentation",
        "url": "https://docs.langchain.com/langsmith/evaluation-concepts"
      },
      {
        "title": "Evaluation types",
        "publisher": "LangSmith documentation",
        "url": "https://docs.langchain.com/langsmith/evaluation-types"
      },
      {
        "title": "Evaluation quickstart",
        "publisher": "LangSmith documentation",
        "url": "https://docs.langchain.com/langsmith/evaluation"
      }
    ]
  },
  {
    "courseSlug": "ai-engineering-foundations",
    "moduleSlug": "evaluation-and-trust",
    "slug": "safety-privacy-and-observability",
    "title": "Safety, privacy and observability",
    "summary": "Threat-model LLM applications, minimise sensitive data, enforce least privilege and instrument workflows without leaking what they process.",
    "status": "draft",
    "durationMinutes": 35,
    "outcomes": [
      "Identify assets, trust boundaries and misuse cases in an LLM application.",
      "Apply data minimisation, redaction and retention rules to model requests and traces.",
      "Explain why prompts and retrieved content cannot replace authentication or authorisation.",
      "Use least privilege, bounded tools, human approval and resource limits to reduce excessive agency.",
      "Design traces, metrics and logs that help diagnose workflows without exposing unnecessary sensitive content.",
      "Define incident, escalation and rollback procedures for unsafe or degraded behaviour."
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "A trustworthy LLM application is more than a model with a careful prompt. It needs security controls around every data and action boundary, privacy rules for the information it processes, and enough observability to detect, investigate and improve failures without turning telemetry into another source of sensitive data."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Start with assets and trust boundaries"
      },
      {
        "type": "paragraph",
        "text": "Threat modelling begins by identifying what the system protects and where information or authority crosses a boundary. Map the user interface, backend, identity provider, model provider, retrieval index, database, tool services, human-review queue and telemetry pipeline. Note which components can read data, change state, issue external actions or retain information."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Assets: account records, health or financial information, credentials, prompts, documents, business rules and tool capabilities.",
          "Trust boundaries: browser to backend, application to model provider, retrieval service to model context, workflow to external tool, and application to logging platform.",
          "Actors: authenticated users, unauthenticated visitors, administrators, reviewers, service identities and external providers.",
          "Misuse cases: prompt injection, sensitive information disclosure, unauthorised tool use, data poisoning, output misuse, resource exhaustion and compromised dependencies."
        ]
      },
      {
        "type": "paragraph",
        "text": "Use a threat model that follows the data and the authority of the system. Ask what an attacker or a mistaken model output could read, influence, trigger or retain at each boundary. Revisit the model when a new tool, data source, provider or workflow capability is added."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Minimise the data sent to models"
      },
      {
        "type": "paragraph",
        "text": "A model request should contain only the information required for the task. Before sending content to a provider, identify sensitive fields, remove unnecessary data and apply the organisation's rules for the specific data class and provider configuration. Replacing a name with a random-looking identifier is pseudonymisation, not guaranteed anonymisation, if the information can still be linked back to a person."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Classify the source data and determine whether it is allowed for this use case and provider.",
          "Select only the records and fields required to answer the request.",
          "Mask or remove identifiers and unrelated sensitive attributes where possible.",
          "Keep lookup keys and re-identification mappings in a protected system that the model cannot access.",
          "Define retention, deletion, residency and access requirements for prompts, outputs, files, traces and evaluation datasets.",
          "Document provider data controls and verify the configuration rather than assuming that no data is retained."
        ]
      },
      {
        "type": "callout",
        "tone": "warning",
        "title": "Logs can become a second copy of the data",
        "text": "Redacting the model request but storing the full prompt, retrieved documents and tool output in telemetry does not solve the privacy problem. Apply data minimisation and access controls to every system that receives a copy."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Prompts are not a security boundary"
      },
      {
        "type": "paragraph",
        "text": "System instructions can guide model behaviour, but they do not authenticate a user, enforce a permission or make retrieved text trustworthy. A user can try to override instructions, and an external document can contain indirect prompt injection. Treat user input, retrieved content and model output as untrusted data even when they appear in a well-formed conversation."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Authenticate the caller in the application and establish identity from a trusted session.",
          "Enforce access to records and tools in backend services and the data layer.",
          "Keep system policy and tool definitions separate from user-provided and retrieved content.",
          "Validate and encode model output before rendering it or passing it to another interpreter or system.",
          "Verify source IDs and citations against the actual retrieval results.",
          "Test direct and indirect prompt-injection attempts using realistic documents and user inputs."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Reduce excessive agency"
      },
      {
        "type": "paragraph",
        "text": "An agent can create risk when it has more tools, permissions or autonomy than the task needs. A workflow should expose only the minimum capabilities required, validate every tool request and require human approval before sensitive or irreversible actions. The model's request to execute an operation is not evidence that the user consented."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Use narrow tools with specific inputs and outputs rather than a general-purpose command executor.",
          "Assign distinct permissions to read, write, approve and administer operations.",
          "Bind every operation to the authenticated principal and the target resource.",
          "Require confirmation for consequential actions and re-check resource state before execution.",
          "Limit model turns, tool calls, execution time, output size and provider spend.",
          "Use idempotency keys and safe retry behaviour for operations with side effects."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Protect the model and tool supply chain"
      },
      {
        "type": "paragraph",
        "text": "The application depends on more than its own code. Models, embedding models, prompt templates, plugins, tools, external APIs, packages, datasets and source documents can all introduce risk. Record which components and versions are in use, review their sources and permissions, and have a process for replacing or disabling a compromised dependency."
      },
      {
        "type": "paragraph",
        "text": "Retrieved or ingested data can also be poisoned or manipulated. Define who may add or approve knowledge sources, verify provenance where possible, monitor unusual changes and make it possible to remove a source and rebuild the index."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Observability: make the workflow inspectable"
      },
      {
        "type": "paragraph",
        "text": "A trace should connect the end-to-end request to the important steps within it: model calls, retrieval, tool execution, routing, handoffs, approvals and final response. A span represents an individual operation within the trace. Metrics aggregate behaviour over time, while logs and events provide additional context about specific outcomes."
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Trace data: run ID, parent-child relationships, step names, durations, status and error category.",
          "Model metadata: provider, model identifier, prompt or configuration version, token counts and response status.",
          "Retrieval metadata: index version, filter identifiers, result counts, ranking scores and source IDs where permitted.",
          "Tool metadata: tool name, validation outcome, permission result, operation ID, retry count and final status.",
          "Operational metrics: request volume, latency, token usage, timeout rate, error rate, retry rate and estimated cost.",
          "Quality and safety signals: evaluation scores, no-evidence outcomes, refusal rate, human escalation and user feedback."
        ]
      },
      {
        "type": "paragraph",
        "text": "Use stable correlation IDs to connect events across services. Keep high-cardinality or sensitive fields out of metric labels. A trace should help engineers identify where a workflow failed without requiring every prompt, response or personal record to be stored indefinitely."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Redact telemetry deliberately"
      },
      {
        "type": "paragraph",
        "text": "Observability is useful only if the data is safe to collect and access. Prefer structured metadata and explicit event fields over recording arbitrary request bodies. Redact secrets and personal data before export, restrict access to trace stores, define retention periods and audit access to sensitive records. When content capture is necessary for debugging, use an approved, time-limited path with a clear purpose."
      },
      {
        "type": "code",
        "language": "typescript",
        "label": "A safe-by-default telemetry event shape",
        "code": "type WorkflowEvent = {\n  runId: string;\n  step: \"retrieve\" | \"model\" | \"tool\" | \"approval\";\n  status: \"ok\" | \"error\" | \"blocked\";\n  durationMs: number;\n  model?: string;\n  toolName?: string;\n  errorCode?: string;\n};\n\n// Record identifiers and outcomes, not raw prompts or secrets.\nfunction toTelemetryEvent(input: WorkflowEvent) {\n  return {\n    run_id: input.runId,\n    workflow_step: input.step,\n    status: input.status,\n    duration_ms: input.durationMs,\n    model: input.model,\n    tool_name: input.toolName,\n    error_code: input.errorCode,\n  };\n}"
      },
      {
        "type": "paragraph",
        "text": "This is a small event-shape illustration, not a complete OpenTelemetry exporter. Production instrumentation should follow the telemetry framework's current semantic conventions, configure sampling and redaction, and make sure identifiers cannot expose private data."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Prepare for incidents and degraded behaviour"
      },
      {
        "type": "paragraph",
        "text": "Monitoring should be connected to an operational response. Define which signals require investigation, who is notified and what actions are available. A spike in tool failures may call for disabling a tool. A prompt-injection incident may require removing a knowledge source or tightening the workflow. A provider outage may require a safe fallback or a clear temporary unavailability response."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Detect: use alerts for abnormal error rates, resource consumption, unsafe tool attempts and quality drift.",
          "Triage: inspect protected traces and determine which users, workflows, sources or tools were affected.",
          "Contain: disable a risky tool, pause a workflow, revoke credentials, remove a source or switch to a safe fallback.",
          "Recover: restore service only after permissions, data and workflow behaviour have been checked.",
          "Learn: add sanitised examples to security tests and evaluation datasets, then record the corrective action."
        ]
      },
      {
        "type": "paragraph",
        "text": "Do not use the model as the only safety monitor for itself. Critical access-control, output-validation and resource-limit failures should be detected and blocked by deterministic application controls."
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Exercise: threat-model an internal knowledge assistant"
      },
      {
        "type": "paragraph",
        "text": "Design a RAG assistant that can search internal policy documents and open a support ticket through a tool. It must keep tenant data separate, minimise the information sent to the model and allow engineers to investigate failures."
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Draw the user, backend, identity provider, retrieval index, model provider, ticket tool and telemetry pipeline.",
          "Mark where personal or confidential data crosses a trust boundary.",
          "List three prompt-injection or unauthorised-access scenarios and the deterministic control that blocks each one.",
          "Define which fields may appear in a trace and which must be redacted or omitted.",
          "Choose metrics for latency, token usage, retrieval failures, tool errors, safety blocks and human escalation.",
          "Write an incident runbook for a compromised knowledge source and an unauthorised ticket action.",
          "Identify which sanitised incident examples should become regression tests."
        ]
      },
      {
        "type": "heading",
        "level": "h2",
        "text": "Check your understanding"
      },
      {
        "type": "list",
        "style": "ordered",
        "items": [
          "Why should a threat model follow data flows and tool authority rather than only the model prompt?",
          "What is the difference between pseudonymisation and anonymisation?",
          "Why can't a system prompt enforce access to a database record?",
          "How do least privilege and bounded autonomy reduce agent risk?",
          "What is the difference between a trace, a metric and a log or event?",
          "Why can storing full prompts in telemetry undermine data minimisation?",
          "Which operational actions should be available when a tool or data source becomes unsafe?",
          "How should a real incident improve the next evaluation and security test set?"
        ]
      }
    ],
    "sources": [
      {
        "title": "Top 10 for LLM Applications (2026)",
        "publisher": "OWASP GenAI Security Project",
        "url": "https://genai.owasp.org/top-10-for-llm-applications-2026/"
      },
      {
        "title": "Generative AI Profile",
        "publisher": "NIST AI Risk Management Framework",
        "url": "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence"
      },
      {
        "title": "OpenTelemetry semantic conventions",
        "publisher": "OpenTelemetry documentation",
        "url": "https://opentelemetry.io/docs/specs/semconv/"
      },
      {
        "title": "OpenTelemetry for Generative AI",
        "publisher": "OpenTelemetry",
        "url": "https://opentelemetry.io/blog/2024/otel-generative-ai/"
      }
    ]
  },
]);

export function getLessons(): Lesson[] {
  return [...lessons, ...additionalLessons];
}

export function getLessonBySlug(courseSlug: string, lessonSlug: string): Lesson | undefined {
  return getLessons().find(
    (lesson) => lesson.courseSlug === courseSlug && lesson.slug === lessonSlug,
  );
}

export function getLessonsForCourse(courseSlug: string): Lesson[] {
  return getLessons().filter((lesson) => lesson.courseSlug === courseSlug);
}
