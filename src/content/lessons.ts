import { z } from 'zod';

const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lead'), text: z.string().min(1) }),
  z.object({ type: z.literal('heading'), level: z.enum(['h2', 'h3']), text: z.string().min(1) }),
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({
    type: z.literal('list'),
    style: z.enum(['ordered', 'unordered']),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['info', 'warning']),
    title: z.string().min(1),
    text: z.string().min(1),
  }),
]);

const lessonSchema = z.object({
  courseSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  moduleSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  status: z.enum(['draft', 'published']),
  durationMinutes: z.number().int().positive(),
  outcomes: z.array(z.string().min(1)).min(1),
  blocks: z.array(contentBlockSchema).min(1),
  sources: z.array(
    z.object({
      title: z.string().min(1),
      publisher: z.string().min(1),
      url: z.string().url(),
    }),
  ).min(1),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonBlock = z.infer<typeof contentBlockSchema>;

/**
 * Local-first lesson content. Draft lessons are visible only as clearly labelled,
 * no-index previews. They are not represented as published course material.
 */
export const lessons: Lesson[] = z.array(lessonSchema).parse([
  {
    courseSlug: 'ai-engineering-foundations',
    moduleSlug: 'llm-application-foundations',
    slug: 'llm-application-landscape',
    title: 'The LLM application landscape',
    summary: 'Understand the components around a model and how a request moves through an LLM-powered application.',
    status: 'draft',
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
]);

export function getLessons(): Lesson[] {
  return lessons;
}

export function getLessonBySlug(courseSlug: string, lessonSlug: string): Lesson | undefined {
  return lessons.find(
    (lesson) => lesson.courseSlug === courseSlug && lesson.slug === lessonSlug,
  );
}

export function getLessonsForCourse(courseSlug: string): Lesson[] {
  return lessons.filter((lesson) => lesson.courseSlug === courseSlug);
}
