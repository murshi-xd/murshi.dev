import { z } from 'zod';

export const profileSchema = z.object({
  experience: z.array(z.object({
    role: z.string().min(1),
    organisation: z.string().min(1),
    period: z.string().min(1),
    description: z.string().min(1),
  })),
  skillGroups: z.array(z.object({
    title: z.string().min(1),
    skills: z.array(z.string().min(1)).min(1),
  })),
  impact: z.array(z.object({
    headline: z.string().min(1),
    detail: z.string().min(1),
  })),
  education: z.array(z.object({
    qualification: z.string().min(1),
    institution: z.string().min(1),
    period: z.string().optional(),
    result: z.string().optional(),
    details: z.string().optional(),
  })),
  certifications: z.array(z.object({
    title: z.string().min(1),
    issuer: z.string().min(1),
    issued: z.string().min(1),
    detail: z.string().min(1),
    url: z.string().url(),
  })),
  developmentCourses: z.array(z.object({
    title: z.string().min(1),
    provider: z.string().min(1),
    period: z.string().min(1),
    url: z.string().url().optional(),
  })),
  memberships: z.array(z.object({
    title: z.string().min(1),
    organisation: z.string().min(1),
    period: z.string().min(1),
    url: z.string().url().optional(),
  })),
  codingProfile: z.object({
    label: z.string().min(1),
    url: z.string().url(),
    description: z.string().min(1),
  }),
});

export type Profile = z.infer<typeof profileSchema>;

/** Professional profile content migrated from the preserved portfolio. */
export const profile: Profile = profileSchema.parse({
  experience: [
    { role: 'Lead Software Engineer', organisation: 'SAHA Care', period: 'Feb 2026 — Present · Preston, UK', description: 'Leading engineering across a regulated telehealth platform: multi-agent AI, clinical workflows, retrieval, analytics, cloud infrastructure and delivery quality.' },
    { role: 'Software Developer', organisation: 'SAHA Care', period: 'Sep 2025 — Jan 2026 · Preston, UK', description: 'Contributed to the healthcare platform’s application engineering, integrations and workflow automation foundations.' },
    { role: 'Full Stack Developer', organisation: 'Freelance', period: 'Sep 2024 — Jun 2025 · Remote', description: 'Designed, developed and deployed full-stack applications and data workflows using React, Spring Boot, Node.js, PostgreSQL, AWS and Docker.' },
    { role: 'Operations Supervisor', organisation: 'Brown Sugar Ice Creams', period: 'Oct 2023 — May 2024 · Preston, UK', description: 'Supported operations across two outlets, including team coordination, inventory, sales analysis and process improvement.' },
    { role: 'Data Science Intern', organisation: 'Codelab Systems', period: 'Sep 2022 — Nov 2022 · India', description: 'Built sales reporting and Power BI dashboards, and analysed business data using Python, SQL and Excel.' },
  ],
  skillGroups: [
    { title: 'AI & Agent Engineering', skills: ['LLMs', 'Multi-agent orchestration', 'LangGraph', 'Tool calling', 'MCP', 'Conversational AI'] },
    { title: 'Backend & Integration', skills: ['Python', 'FastAPI', 'Flask', 'Node.js', 'REST APIs', 'System integration'] },
    { title: 'Frontend & Full Stack', skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'REST', 'SSE'] },
    { title: 'Machine Learning', skills: ['Supervised learning', 'Regression', 'Decision trees', 'Feature engineering', 'Model evaluation'] },
    { title: 'Data Engineering', skills: ['SQL', 'Pandas', 'NumPy', 'ETL', 'Data cleaning', 'Multi-source integration'] },
    { title: 'Databases', skills: ['PostgreSQL', 'MongoDB', 'Vector search'] },
    { title: 'Cloud & DevOps', skills: ['AWS', 'ECS Fargate', 'Docker', 'Terraform', 'CI/CD', 'Blue/Green deployments'] },
    { title: 'Architecture & Quality', skills: ['Hexagonal architecture', 'Multi-tenancy', 'IAM', 'Testing', 'Observability', 'Audit trails'] },
  ],
  impact: [
    { headline: '42% smaller Docker image', detail: 'Reduced image size from 3.43 GB to approximately 2 GB.' },
    { headline: '80% faster warm builds', detail: 'Reduced build time from 17 minutes to approximately 3–4 minutes.' },
    { headline: '60% faster Fargate cold starts', detail: 'Reduced cold-start time from 25 seconds to approximately 8–10 seconds.' },
  ],
  education: [
    { qualification: 'MSc Applied Data Science', institution: 'University of Central Lancashire · Preston, UK', period: 'Sep 2023 — Sep 2024', result: 'GPA 3.11 / 4.0' },
    { qualification: 'B.Eng Computer Science', institution: 'Visvesvaraya Technological University · Mangalore, India', period: 'Aug 2019 — Mar 2023', result: 'First-Class Honours' },
    { qualification: 'Higher Secondary Certificate · Science', institution: 'Kerala State Board of Higher Secondary Education · India', period: 'Completed March 2019', result: '90%', details: 'Physics · Chemistry · Mathematics · Computer Science' },
    { qualification: 'Secondary School Leaving Certificate', institution: 'Kerala, India' },
  ],
  certifications: [
    { title: 'AWS Cloud Practitioner Certification', issuer: 'Amazon Web Services', issued: 'Issued January 2025', detail: 'Cloud fundamentals, core AWS services, security, architecture, pricing and support.', url: 'https://www.credly.com/badges/ca0c0afa-188e-458f-945b-3de94e109d71/public_url' },
    { title: 'An Ethical Framework for Using AI', issuer: 'BCS · Responsible AI', issued: 'Issued November 2026', detail: 'Ethical AI, safeguarding ethical behaviour and the DIODE framework.', url: 'https://www.bcs.org/validate-your-digital-badge/?credential=8dc85502-2297-4615-b83f-c0c3a9c866d5' },
    { title: 'Data Privacy, Governance, and Policy in AI', issuer: 'BCS · AI Data Governance', issued: 'Issued November 2026', detail: 'Data governance, ethical data handling and AI policy.', url: 'https://www.bcs.org/validate-your-digital-badge/?credential=5bd7c3a1-563f-4e32-9ce9-555a50750d3a' },
  ],
  developmentCourses: [
    { title: 'Process Data from Dirty to Clean', provider: 'Coursera', period: 'Nov 2024' },
    { title: 'Getting Started with Enterprise Data Science', provider: 'IBM', period: 'Jan 2024' },
    { title: 'Foundations: Data, Data, Everywhere', provider: 'Coursera', period: 'Oct 2022', url: 'https://www.coursera.org/account/accomplishments/certificate/YKPTJYX3CH64' },
    { title: 'Prepare Data for Exploration', provider: 'Coursera', period: 'Aug 2023' },
    { title: 'Ask Questions to Make Data-Driven Decisions', provider: 'Coursera', period: 'Aug 2023' },
    { title: 'Python 101 for Data Science', provider: 'Cognitive Class', period: 'Jan 2022' },
    { title: 'Machine Learning with Python', provider: 'Cognitive Class', period: 'May 2022' },
    { title: 'Fundamentals of Red Hat Enterprise Linux', provider: 'Red Hat', period: 'Jan 2022' },
  ],
  memberships: [
    { title: 'Professional Member — MBCS', organisation: 'BCS, The Chartered Institute for IT', period: 'Nov 2026 – Oct 2027', url: 'https://www.credly.com/badges/74490800-589a-48c3-8dc3-d70626ecb2a7/linked_in_profile' },
    { title: 'E-Student Member', organisation: 'Royal Statistical Society', period: 'Sep 2023 – Sep 2024' },
  ],
  codingProfile: { label: 'LeetCode', url: 'https://leetcode.com/u/muhammedmurshidpp/', description: 'View my problem-solving profile.' },
});
