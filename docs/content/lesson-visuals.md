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
  "series": [
    { "dataKey": "accepted", "label": "Schema accepted" }
  ],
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

## Storage setup

The `lesson-media` bucket is provisioned in Supabase through a versioned migration. Its current configuration is:

| Setting | Value |
| --- | --- |
| Bucket name | `lesson-media` |
| Public bucket | Enabled (public teaching assets only) |
| File size limit | 10 MB |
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

## Package choices

- **Mermaid 12.4.1**: text-authored, versionable diagrams rendered as SVG. Loaded only when a lesson includes a diagram. Mermaid 12 requires Node.js 22.12+; the repository's CI uses Node 22.
- **Recharts 3.11.3**: React-native SVG charts with responsive containers and an accessibility layer. The chart renderer is loaded only when a lesson includes a chart.
- **react-is 19.3.1**: aligned with the project's React 19.3.1 runtime, as required by Recharts' peer dependency.
- **Next.js Image**: used for asset sizing, lazy loading and image optimisation. No additional image component dependency is needed.

All three visual content types are validated before rendering. Mermaid does not execute arbitrary lesson JavaScript, and chart blocks cannot supply component names, callbacks or external data URLs.
