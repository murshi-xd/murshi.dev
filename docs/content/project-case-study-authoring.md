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
8. Link to the source repository when it is public and safe to share. Otherwise use `website` to link to a public page about the project. A study with neither says that its results come from unpublished work.
   When the words of a study change, change its `updatedAt`: the sitemap uses it. If its summary is over 160 characters, give it a shorter line in `searchTexts`.
9. For the Saha overview (`saha-care`), write only what saha.co.uk says in public. Leave out architecture, suppliers, internal figures, unreleased features and treatment names, and say “registered with the MHRA”, never “approved”. The four engineering studies from that work (`ai-agent-platform`, `speech-to-text-evaluation`, `multilingual-knowledge-search`, `cloud-releases-as-code`) may explain method, common tools and measured results. They leave out suppliers, security detail, costs in money, faults, private design and anything about patients or colleagues, and say which part was Muhammed's. Saha approves their text before release.
10. In the homepage impact section, state what the system does now and its scale. Do not compare with an early version or a bug, and check each number against its original record. Each result may carry a `story` (problem, steps, skills, result, and optionally an `includes` list of the separate things it covers), shown in the "How I did it" panel. Describe the method and common tools; leave out costs in money, faults, internal names, private design and anything about patients or colleagues. The organisation approves the text before release.
11. For team projects, say so, and claim only what the public case study says the team delivered.

## Publication
- Only projects with a structured `caseStudy` object generate a detail route and sitemap entry.
- Projects without sufficient evidence remain visible in the catalogue but do not receive a detail route.
- The detail page uses static generation and metadata derived from the project content.
- Update the relevant tests when adding or editing a case study.
