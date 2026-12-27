# Project case-study authoring

## Purpose
Case studies explain the engineering problem, the decisions made, the shape of the system and what the available evidence supports. They are not promotional summaries.

## Content model
Project summaries remain concise on the Projects index. Detailed content is added through the optional `caseStudy` field in `src/content/projects.ts` and rendered at `/projects/[slug]`.

A case study contains:
- Introduction and challenge.
- Ordered engineering approach.
- System architecture layers.
- Evidence from code, README files, project artefacts or measured results.
- Explicit limitations and missing evidence.
- A concise engineering takeaway.

## Evidence standards
1. Inspect the project repository and artefacts before writing.
2. Use technologies and architectural claims that can be verified from the source.
3. Do not invent performance, accuracy, adoption, business-impact or user-satisfaction metrics.
4. Do not turn a planned capability into a shipped feature.
5. Record known contradictions in source material instead of choosing the more flattering claim.
6. Describe dataset scope and methodological limitations.
7. Avoid private employer, customer, patient or operational information unless expressly approved for publication.
8. Link to the source repository when it is public and safe to share.

## Publication
- Only projects with a structured `caseStudy` object generate a detail route and sitemap entry.
- Projects without sufficient evidence remain visible in the catalogue but do not receive a detail route.
- The detail page uses static generation and metadata derived from the project content.
- Update the relevant tests when adding or editing a case study.
