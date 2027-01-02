# Lesson visuals

Murshi.dev lessons use a validated, ordered block array in each lesson's `content.blocks` JSON field. Visuals are first-class blocks, so they can be inserted between lesson text and code without changing the page template.

## Supported visual blocks

### Image

Use `assetPath` relative to the public Supabase Storage bucket named `lesson-media`. Do not paste a full URL into lesson JSON.

```json
{
  "type": "image",
  "assetPath": "ai-engineering-foundations/request-lifecycle.webp",
  "alt": "A request moves from the client through an API, context assembly and model before validation.",
  "caption": "A simplified LLM request lifecycle.",
  "description": "The backend authenticates the caller, retrieves only permitted context, invokes the model and validates the result before returning a response.",
  "width": 1600,
  "height": 900
}
```

Required accessibility and layout fields are `alt`, `width` and `height`. Supply a caption for context. Add a longer description when the image contains information that cannot be explained adequately by short alt text.

Images are rendered through Next.js `Image`, with width and height supplied to prevent layout shift. The Next.js image remote pattern is restricted to the configured Supabase project's public `lesson-media` path. Asset paths are validated as relative bucket paths and reject traversal segments.

### Diagram

Use Mermaid source for architecture diagrams, flowcharts, sequence diagrams, state diagrams and other supported Mermaid syntax.

```json
{
  "type": "diagram",
  "title": "One request, several trust boundaries",
  "description": "The backend authenticates and authorises the request, assembles context, calls the model, validates any requested tool operation and validates the final output.",
  "source": "flowchart LR\n  A[Client] --> B[Backend API]\n  B --> C[Permissions]\n  C --> D[Orchestrator]\n  D --> E[Model]\n  E --> F[Output validation]"
}
```

The renderer lazy-loads Mermaid in the browser. It uses `securityLevel: strict`, disables HTML labels and does not enable Mermaid click callbacks. Source is parsed before rendering and has a 12,000-character schema limit. The required text description is always shown, including when rendering fails.

### Chart

Use Recharts for numeric line, bar and area charts. Data is stored with the lesson, not fetched from a remote URL.

```json
{
  "type": "chart",
  "chartType": "bar",
  "title": "Illustrative schema-validation outcomes",
  "description": "Four teaching examples. These values are illustrative, not benchmark measurements.",
  "xKey": "input",
  "xLabel": "Example input",
  "yLabel": "1 = accepted, 0 = rejected",
  "series": [{ "dataKey": "accepted", "label": "Schema accepted" }],
  "data": [
    { "input": "Valid event", "accepted": 1 },
    { "input": "Missing date", "accepted": 0 },
    { "input": "Wrong field type", "accepted": 0 },
    { "input": "Unexpected field", "accepted": 0 }
  ]
}
```

Supported chart types are `line`, `bar` and `area`. A chart must include a title, plain-language description, x-axis key, at least one named series and at least two rows of data. The schema limits a chart to four series and forty rows, requires every series value to be finite numeric data, and checks that each row includes the x-axis field.

Every chart is accompanied by a `View chart data` table so the underlying values remain available to keyboard, screen-reader and text-only users. Charts use Recharts' accessibility layer and disable non-essential entrance animations.

## Editorial-grade visual blocks

### Layered architecture infographic

Use `architecture` for the reference style of layered system diagrams: numbered layers, coloured component cards, cross-cutting side panels and a legend. Use concise component responsibilities rather than product logos or decorative labels. A layer can contain up to five component cards, and a visual can contain up to seven layers.

Supported accents are `blue`, `teal`, `green`, `violet`, `amber` and `rose`. Supported icon keys are deliberately allow-listed (for example `app`, `server`, `database`, `shield`, `brain`, `workflow`, `search`, `tool`, `chart`, `file`, `user`, `queue`, `cloud`, `code`, `network`). Unknown icons are rejected by Zod.

### Interactive architecture

Use `interactive_diagram` when selecting a component materially improves understanding. Each node supplies a stable ID, title, short description, optional detail, icon, accent and canvas coordinates. Edges reference existing node IDs and are marked as `solid` or `dashed`.

The React Flow renderer draws a still picture: cards joined by curved wires, with selected-node inspection and a mobile tap-to-inspect component list. It does not pan or zoom and has no minimap, so the page scrolls past it. Nodes are not draggable or connectable by learners. Keep a plain-language description and explanatory node details so the interaction is not the only source of information.

### Process walkthrough

Use `process_flow` for request lifecycles, algorithm steps and multi-stage decisions. Each step has a title, explanation, icon and optional expanded detail. Learners can select a step or move forward and backward; the component respects reduced-motion preferences.

### Concept infographic

Use `infographic` for two to eight concise cards that compare stages, responsibilities, trade-offs or properties. It supports a title, optional subtitle, numbered cards, colour accents and a takeaway. Do not turn long prose into cards merely to fill space.

### Mathematics

Use `math` for LaTeX expressions. Every formula requires a plain-language description. KaTeX renders HTML and MathML with untrusted markup disabled. Keep equations short enough to read on a phone.

### Code

Code blocks render through Shiki on the server using a fixed language allow-list and a fixed theme. Code content remains text; it is never executed by the lesson renderer. Runnable exercises require a separate sandbox and explicit resource/security controls.

## One look for every picture

Architecture, interactive, process, concept and chart blocks are drawn like the project pictures: a soft flowing blue wash, a few white frosted cards with a wide pale edge, dark ink text, blue curved wires with white-ringed dots, and pill labels. The title and description sit on the page above the picture, with no small label over them. The values are the `--picture-*` tokens in `globals.css`; the rules are under “Pictures” at the end of `LessonVisuals.module.css`. Knowledge checks and practice are forms, not pictures, and keep the dark plate. A worked example is neither: it is written as ordinary chapter text.

Keep a picture to about five cards with large text. Four concept cards sit two by two.

## Responsive and accessibility behaviour

- Architecture cards reflow into a single-column layout for narrow screens; component cards use two columns where space allows.
- Interactive architecture includes a mobile list of selectable components as an alternative to the pan/zoom canvas.
- Process-flow stages have labelled controls and a visible current-step indicator.
- Motion-based reveals respect `prefers-reduced-motion`.
- Charts include a data table. Math and complex images include descriptions. Diagrams require descriptions adjacent to the visual.
- All visual block headings use unique IDs so a lesson can include multiple visuals without duplicate HTML IDs.
- Visual CSS and the React Flow/KaTeX styles load with lesson visual components rather than being part of the global site stylesheet.
- Architecture colours are not the sole carrier of meaning: layer titles, component labels and flow legends remain visible.

## Package choices

| Package         | Pinned version | Use                                            |
| --------------- | -------------- | ---------------------------------------------- |
| `mermaid`       | 12.4.1         | Text-defined technical diagrams                |
| `recharts`      | 3.11.3         | Responsive SVG data charts                     |
| `@xyflow/react` | 13.1.0         | Interactive node and edge architecture maps    |
| `motion`        | 15.0.3         | Reduced-motion-aware staged transitions        |
| `shiki`         | 4.6.1          | Server-side syntax highlighting                |
| `katex`         | 0.19.4         | Mathematical notation                          |
| `react-is`      | 19.3.1         | Recharts peer dependency aligned with React 19 |

The lesson visual renderer lazy-loads specialised components by block type. React Flow is not loaded for lessons without interactive diagrams; Recharts is not loaded when there is no chart; KaTeX styles load with math content. The global site stylesheet does not include the lesson-only visual styles.

## Storage setup

The `lesson-media` bucket is provisioned in Supabase through a versioned migration. Its current configuration is:

| Setting            | Value                                                 |
| ------------------ | ----------------------------------------------------- |
| Bucket name        | `lesson-media`                                        |
| Public bucket      | Enabled (public teaching assets only)                 |
| File size limit    | 10 MB                                                 |
| Allowed MIME types | `image/jpeg`, `image/png`, `image/webp`, `image/avif` |

Upload assets using stable, descriptive paths such as `ai-engineering-foundations/request-lifecycle.webp`. Copy that path into the lesson's `assetPath` field.

The bucket is public because published lessons are public. Only intentionally public teaching material belongs in it. Never store patient data, personal documents, credentials, private course files or other restricted material in this bucket. The website uses only the Supabase publishable key and has no public upload endpoint; upload assets through the owner-controlled Supabase Dashboard. The only public Storage policy is SELECT for this bucket. Do not add public INSERT, UPDATE or DELETE policies.

If a future authenticated authoring interface needs to upload files, implement a separate authorised upload flow with explicit Storage policies, file validation, size limits and audit events. Do not grant write access to the public website client.

## Editing and publishing

1. Upload a public teaching image to the `lesson-media` bucket when needed.
2. Add the visual block to the lesson's `content.blocks` array in Supabase Table Editor at the position where it should appear.
3. Keep all text, alt text, captions, descriptions, Mermaid source and chart data in the structured block.
4. Validate the record against the Zod lesson schema before publishing.
5. Publish the lesson only after content review. A visual block does not change the lesson's editorial status.

CMS changes use the existing 60-second content revalidation window. Adding a new block type or changing the renderer still requires a code deployment.

Every visual block is validated by the lesson Zod schema before rendering. Lesson data cannot supply arbitrary React components, callbacks or executable JavaScript. Architecture, diagram and infographic blocks use constrained icon, accent and connector enums. Interactive graph edges must reference known node IDs.

### Architecture infographic

Use the `architecture` block for the layered, editorial-style architecture visuals used in enterprise and AI engineering courses. Each layer has its own accent, components, icon, descriptions and optional number. Optional side panels hold cross-cutting concerns such as governance and observability. A legend explains flow and boundaries.

```json
{
  "type": "architecture",
  "variant": "layered",
  "title": "Core LLM application architecture",
  "subtitle": "From request to controlled response",
  "description": "The application coordinates identity, context, model work, data and validation.",
  "layers": [
    {
      "id": "application",
      "number": 1,
      "title": "Application layer",
      "description": "Accepts and routes requests.",
      "accent": "blue",
      "components": [
        {
          "id": "api",
          "title": "Backend API",
          "description": "Applies application rules.",
          "icon": "server"
        }
      ]
    },
    {
      "id": "model",
      "number": 2,
      "title": "Model layer",
      "description": "Generates responses.",
      "accent": "violet",
      "components": [
        {
          "id": "llm",
          "title": "LLM provider",
          "description": "Processes supplied context.",
          "icon": "brain"
        }
      ]
    }
  ],
  "sidePanels": [
    {
      "title": "Governance",
      "accent": "rose",
      "items": [
        {
          "title": "Access control",
          "description": "Checks caller permissions.",
          "icon": "shield"
        }
      ]
    }
  ],
  "legend": [
    { "style": "solid", "label": "Primary request flow" },
    { "style": "dashed", "label": "Feedback flow" },
    { "style": "boundary", "label": "Cross-cutting boundary" }
  ]
}
```

Supported variants are `layered` and `pipeline`. Layer count is bounded from two to seven; component IDs and layer IDs must be unique. Supported icons and accent colours are a closed enum, not arbitrary HTML or icon component names.

### Interactive architecture

Use `interactive_diagram` for node-based system maps. Nodes include their own positions, descriptions, detail text and accent. Edges must reference existing node IDs and use either solid or dashed styles.

The renderer uses `@xyflow/react` for layout, fit-to-view, curved wires and node selection. A wire leaves and arrives on the sides that face each other, so place nodes left to right or top to bottom and keep to six or fewer. Selecting a node opens a text inspector below the canvas. Nodes are intentionally not draggable or editable by learners; the graph is an explanatory model, not a diagram editor. React Flow attribution remains visible.

Keep the node count small enough to remain readable on mobile. Provide short node descriptions and a useful detail for each node. The surrounding text description remains visible even if the interactive canvas cannot load.

### Process flow

Use `process_flow` for step-by-step execution walkthroughs. Each step has a title, description, icon and optional detail. Learners move through steps with Previous/Next controls or select a stage directly. Motion transitions respect reduced-motion preferences and no autoplay is used.

### Educational infographic

Use `infographic` for a concise set of two to eight related concepts, principles or stages. Each card includes a number, title, description, icon and accent. Add a short takeaway where it helps synthesise the concepts.

### Mathematics

Use `math` for a single KaTeX expression with an accessible plain-language description. KaTeX is rendered on the server with HTML and MathML output, `trust: false` and strict parsing. If rendering fails, the raw expression is displayed rather than hiding the content.

### Code highlighting

All lesson code blocks are rendered with Shiki on the server. The supported lesson languages are JSON, TypeScript and Python. If highlighting fails, the original code is rendered as plain text. Code examples remain copyable/selectable and do not execute in the lesson page.

## Visual content authoring principles

- Use an architecture infographic when the learner needs a complete system overview; use an interactive diagram when inspecting relationships is valuable.
- Use process flows to show temporal order and important branch outcomes.
- Use charts only when the data carries meaning. Label simulated or illustrative data explicitly.
- Avoid putting every concept into one dense diagram. Split large architectures into layers and use side panels for cross-cutting concerns.
- Include at least one accessible description and explanatory prose for each complex visual.
- Don't use animation as decoration; it should reveal sequence, relationship or state.
- Static architecture and infographic blocks render responsively without requiring a canvas. Interactive graphs are an enhancement, not the sole source of information.

## Scene: one fixed drawing

`scene` is a picture of one moment: a screen on the left showing what happens (up to four rows: something you typed, a reply, a status or a note) and, on the right, one named point for each row, joined to it by a wire. It is drawn as a single 960 × 640 drawing from the same parts as the project pictures and scaled as a whole, so a phone shows the same picture as a desktop, only smaller, and nothing reflows.

The limits are there so every line fits inside the drawing: a row holds at most 30 characters, a point's label 14 and its text 22, and there is one point for each row. Anything longer belongs in the text under the picture. Write `about` as the sentence read out in place of the drawing. Use a scene when the picture shows the thing itself; if it would only be text in boxes, write a list.

## Drawing and bars: the other fixed pictures

`drawing` and `bars` are drawn the same way as `scene`: one 960 by 640 image that scales as a whole, so a phone shows the same picture as a desktop.

- `drawing` places up to eight cards on a grid (`col` 1 to 4, `row` 1 to 5, optional `span`) and joins them with `wires`. Use it for layers, a route, a tree, or numbered steps (`step`). Mark the one card that matters most with `accent`.
- `bars` shows two to six values side by side, with `measure` naming what is counted.

A card may also hold:

- `icon`: one of the names in `src/components/learning/drawing-icon-names.ts`. It sits beside the label, or above it on a narrow card. A card has an icon or a `step`, not both.
- `value` and `unit`: a big number with a few words beside it.
- `rows`: a small table of up to five lines, a name on the left and its value on the right.
- `tag`: a small pill for a status or a short figure.
- `rowSpan`: how many grid rows the card covers. A card with a table usually needs two or three.

Label sample figures as such in the card's `note` or the caption.

Each card holds a short `label` and one short `note` on a single line. `problems()` in `src/components/learning/drawing-layout.ts` reports any line too long for its card, and the chapter tests fail if it finds one. Put detail that does not fit into the paragraph beside the picture, not into the card.

Prefer these over `architecture`, `interactive_diagram`, `process_flow`, `infographic` and `chart`, which rearrange themselves on small screens.
