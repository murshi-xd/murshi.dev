-- Editorial display titles and course summaries.
-- Original title columns, exact source text, source items and source mappings remain unchanged.
-- Learner-facing copy is stored separately in metadata.display_title / metadata.display_summary.

update public.curriculum_courses
set metadata = coalesce(metadata, '{}'::jsonb) || jsonb_build_object(
  'display_summary',
  case slug
    when 'ai-assisted-software-engineering' then
      'Plan, build, test and review software with coding agents, reusable skills, MCP integrations and disciplined engineering workflows.'
    when 'ai-engineering' then
      'Build from computer science and data foundations to machine learning, deep learning, LLM applications, retrieval, agents and production AI systems.'
    when 'system-design-architecture' then
      'Learn to design scalable, reliable systems—from requirements and data modelling to distributed architecture, resilience and technical trade-offs.'
    when 'cloud-production-engineering' then
      'Deploy, secure, monitor and operate applications and AI services across cloud infrastructure and production environments.'
  end
),
updated_at = now()
where slug in (
  'ai-assisted-software-engineering',
  'ai-engineering',
  'system-design-architecture',
  'cloud-production-engineering'
);

-- AI Engineering phase display titles.
update public.curriculum_phases p
set metadata = coalesce(p.metadata, '{}'::jsonb) || jsonb_build_object('display_title', v.display_title),
    updated_at = now()
from public.curriculum_courses c,
(values
  ('ai-engineering', 8, 'AI Evaluation & Quality Assurance'),
  ('ai-engineering', 11, 'Enterprise AI Platform Architecture'),
  ('ai-assisted-software-engineering', 1, 'Foundations of AI-Assisted Software Engineering'),
  ('ai-assisted-software-engineering', 4, 'Reusable Skills & Workflow Design'),
  ('ai-assisted-software-engineering', 7, 'The AI-Assisted Development Ecosystem'),
  ('ai-assisted-software-engineering', 8, 'Requirements, Specification & Architecture'),
  ('ai-assisted-software-engineering', 10, 'Debugging, Code Review & Verification'),
  ('ai-assisted-software-engineering', 12, 'Hooks, Plugins & Extensibility'),
  ('ai-assisted-software-engineering', 13, 'Security, Privacy & Governance'),
  ('ai-assisted-software-engineering', 14, 'Team Workflows & Collaboration'),
  ('ai-assisted-software-engineering', 15, 'End-to-End AI-Assisted Engineering'),
  ('system-design-architecture', 4, 'Messaging & Event-Driven Architecture'),
  ('system-design-architecture', 7, 'Reliability, Availability & Disaster Recovery'),
  ('system-design-architecture', 8, 'Security, Privacy & Multi-Tenancy'),
  ('system-design-architecture', 10, 'System Design Interview Problems'),
  ('system-design-architecture', 11, 'Senior-Level Interview Practice & Architectural Judgement'),
  ('system-design-architecture', 12, 'Enterprise Architecture & Principal Engineering'),
  ('system-design-architecture', 13, 'Cross-Cutting Topics & Mastery Tracking'),
  ('cloud-production-engineering', 1, 'Cloud Infrastructure & Model Serving'),
  ('cloud-production-engineering', 2, 'DevOps, MLOps, LLMOps & AgentOps'),
  ('cloud-production-engineering', 3, 'Observability & Reliability Engineering'),
  ('cloud-production-engineering', 4, 'Infrastructure, Deployment & Production Operations'),
  ('cloud-production-engineering', 5, 'Multi-Tenant Architecture & FinOps')
) as v(course_slug, sequence_order, display_title)
where c.slug = v.course_slug
  and p.course_id = c.id
  and p.sequence_order = v.sequence_order;

-- Correct imported/overlapping module labels without rewriting their source title fields.
update public.curriculum_modules m
set metadata = coalesce(m.metadata, '{}'::jsonb) || jsonb_build_object('display_title', v.display_title),
    updated_at = now()
from public.curriculum_phases p
join public.curriculum_courses c on c.id = p.course_id,
(values
  ('ai-engineering', 10, 3, 'AI Governance and Risk Management'),
  ('system-design-architecture', 10, 4, 'Advanced System Design Cases'),
  ('system-design-architecture', 11, 2, 'Advanced Follow-Up Questions'),
  ('system-design-architecture', 11, 3, 'Interview Assessment Scorecard')
) as v(course_slug, phase_order, module_order, display_title)
where m.phase_id = p.id
  and c.id = p.course_id
  and c.slug = v.course_slug
  and p.sequence_order = v.phase_order
  and m.sequence_order = v.module_order;

-- Improve the four learning-path cards in the existing CMS.
update public.content_entries e
set title = v.title,
    summary = v.description,
    description = v.description,
    content = coalesce(e.content, '{}'::jsonb) || jsonb_build_object(
      'level', v.level,
      'topics', v.topics
    ),
    updated_at = now()
from (values
  ('ai-engineering', 'AI Engineering', 'Foundations to production AI systems',
   'Design and evaluate AI applications, from LLMs and retrieval to agents and production systems.',
   '["LLM application architecture","RAG and retrieval","Agents and tool calling","Evaluation and reliability"]'::jsonb),
  ('system-design', 'System Design & Architecture', 'Designing reliable, scalable systems',
   'Reason about system boundaries, distributed components, data, APIs and architectural trade-offs.',
   '["Architecture fundamentals","Data and API design","Scalability and reliability","Technical decision-making"]'::jsonb),
  ('ai-assisted-development', 'AI-Assisted Software Engineering', 'Engineering with coding agents',
   'Use coding agents with clear context, structured workflows, testing and human review.',
   '["AI coding workflows","Context and specifications","Testing and code review","Agent integrations"]'::jsonb),
  ('cloud-production', 'Cloud & Production Engineering', 'From deployment to operations',
   'Deploy, secure, monitor and operate applications and AI services reliably.',
   '["Cloud infrastructure","Containers and deployment","Observability and SRE","Security and operations"]'::jsonb)
) as v(slug, title, level, description, topics)
where e.content_type = 'learning_path'
  and e.slug = v.slug;

-- Keep the migration re-runnable during preview setup.

-- Complete the phase-title style pass for the AI-assisted engineering roadmap.
update public.curriculum_phases p
set metadata = coalesce(p.metadata, '{}'::jsonb) || jsonb_build_object('display_title', v.display_title),
    updated_at = now()
from public.curriculum_courses c,
(values
  ('ai-assisted-software-engineering', 2, 'Claude Code and the Claude Ecosystem'),
  ('ai-assisted-software-engineering', 3, 'Context Engineering and Project Instructions'),
  ('ai-assisted-software-engineering', 5, 'MCP and Developer-Agent Integrations'),
  ('ai-assisted-software-engineering', 6, 'Agentic Coding Workflows and Orchestration'),
  ('ai-assisted-software-engineering', 9, 'AI-Assisted Testing and Software Quality'),
  ('ai-assisted-software-engineering', 11, 'Engineering Productivity and Automation')
) as v(course_slug, sequence_order, display_title)
where c.slug = v.course_slug and p.course_id = c.id and p.sequence_order = v.sequence_order;
