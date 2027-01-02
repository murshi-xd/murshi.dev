import {
  loadPublicArticles,
  loadPublicCaseStudyProjects,
  loadPublicCourses,
  loadPublicLessonBySlug,
  loadPublicLessonRefs,
  loadPublicProfile,
} from '@/content/cms-readers';
import { projectCardText } from '@/content/projects';
import { SITE_URL } from '@/lib/site';

const address = (path: string) => new URL(path, SITE_URL).toString();
const bullets = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

/** Every published lesson with its title: in course order, then any the outlines do not hold. */
async function loadLessonList() {
  const [courses, refs] = await Promise.all([loadPublicCourses(), loadPublicLessonRefs()]);
  const key = (course: string, lesson: string) => `/courses/${course}/lessons/${lesson}`;
  const published = new Set(refs.map((ref) => key(ref.courseSlug, ref.slug)));

  const outlined = courses.flatMap((course) =>
    course.phases
      .flatMap((phase) => phase.modules)
      .flatMap((module) => module.lessons)
      .map(({ slug, title, summary }) => ({ path: key(course.slug, slug), title, summary })),
  );
  const listed = [...new Map(outlined.map((lesson) => [lesson.path, lesson])).values()].filter(
    (lesson) => published.has(lesson.path),
  );

  const known = new Set(listed.map((lesson) => lesson.path));
  const others = await Promise.all(
    refs
      .filter((ref) => !known.has(key(ref.courseSlug, ref.slug)))
      .map(async (ref) => {
        const lesson = await loadPublicLessonBySlug(ref.courseSlug, ref.slug);
        return lesson
          ? [{ path: key(ref.courseSlug, ref.slug), title: lesson.title, summary: lesson.summary }]
          : [];
      }),
  );
  return { courses, lessons: [...listed, ...others.flat()] };
}

const introduction = `# Murshi.dev

> The website of Muhammed Murshid, a lead software engineer in Preston, UK, who builds AI systems, full-stack software and cloud platforms. It holds engineering case studies, technical writing and software and AI lessons.

- Website: ${SITE_URL}/
- Language: English (UK)
- Author and publisher: Muhammed Murshid`;

const profiles = `- [LinkedIn](https://linkedin.com/in/murshidpp)
- [GitHub](https://github.com/murshi-xd)
- [LeetCode](https://leetcode.com/u/muhammedmurshidpp/)`;

const guidance = `- Link to the page itself when citing it, and name Muhammed Murshid as the author.
- Keep the limits a page states beside its results. Most Saha and AuraDev work is team work, and each page says which part was the author’s own.
- Results in speech and search were measured in tests. They are engineering results, not clinical ones.
- A course outline is a plan. Only the lessons listed here are published.
- Nothing here is medical, legal or financial advice.`;

/** The short guide at /llms.txt: what the site is, and a link to every published page. */
export async function createLlmsText(): Promise<string> {
  const [projects, articles, { lessons }] = await Promise.all([
    loadPublicCaseStudyProjects(),
    loadPublicArticles(),
    loadLessonList(),
  ]);
  const published = articles.filter((article) => article.status === 'published');
  const link = (title: string, path: string, text: string) =>
    `[${title}](${address(path)})${text ? `: ${text}` : ''}`;

  const sections = [
    introduction,
    `## Main pages\n\n${bullets([
      link('About', '/about', 'Experience, education, skills and editorial approach.'),
      link('Projects', '/projects', 'Every project, with a case study for most of them.'),
      link('Learn', '/learn', 'Four learning paths in software and AI engineering.'),
      link('Resources', '/resources', 'Official documentation worth starting from.'),
      link('Contact', '/#contact', 'How to get in touch.'),
    ])}`,
    `## Case studies\n\n${bullets(
      projects.map((project) => {
        const { title, text } = projectCardText(project);
        return link(title, `/projects/${project.slug}`, text);
      }),
    )}`,
    lessons.length > 0 &&
      `## Lessons\n\n${bullets(lessons.map(({ title, path, summary }) => link(title, path, summary)))}`,
    published.length > 0 &&
      `## Articles\n\n${bullets(
        published.map(({ title, slug, description }) => link(title, `/blog/${slug}`, description)),
      )}`,
    `## Author profiles\n\n${profiles}`,
    `## Using this content\n\n${guidance}`,
    `## Optional\n\n${bullets([
      link('Full guide', '/llms-full.txt', 'The same guide with the text of every case study.'),
      link('Sitemap', '/sitemap.xml', 'Every public page.'),
    ])}`,
  ];
  return `${sections.filter(Boolean).join('\n\n')}\n`;
}

/** The long guide at /llms-full.txt: the author's background and the text of every case study. */
export async function createLlmsFullText(): Promise<string> {
  const [projects, articles, profile, { courses, lessons }] = await Promise.all([
    loadPublicCaseStudyProjects(),
    loadPublicArticles(),
    loadPublicProfile(),
    loadLessonList(),
  ]);
  const published = articles.filter((article) => article.status === 'published');

  const studies = projects.flatMap((project) => {
    const study = project.caseStudy;
    if (!study) return [];
    return [
      [
        `### ${projectCardText(project).title}`,
        address(`/projects/${project.slug}`),
        project.summary,
        `Technologies: ${project.tags.join(', ')}`,
        `**The problem.** ${study.challenge}`,
        `**How it was done**\n\n${bullets(study.approach.map(({ title, detail }) => `${title}: ${detail}`))}`,
        `**Evidence**\n\n${bullets(study.evidence)}`,
        study.limitations.length > 0 && `**Limits**\n\n${bullets(study.limitations)}`,
        `**Takeaway.** ${study.takeaway}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
    ];
  });

  const sections = [
    introduction,
    `## Author\n\n${profiles}`,
    `### Experience\n\n${bullets(
      profile.experience.map(
        ({ role, organisation, period, description }) =>
          `${role}, ${organisation} (${period}). ${description}`,
      ),
    )}`,
    `### Results\n\n${bullets(profile.impact.map(({ headline, detail }) => `${headline}. ${detail}`))}`,
    `## Case studies\n\n${studies.join('\n\n')}`,
    `## Learning paths\n\n${bullets(
      courses.map(
        ({ title, description, status }) =>
          `${title} (${status === 'published' ? 'available' : 'in development'}): ${description}`,
      ),
    )}`,
    lessons.length > 0 &&
      `### Published lessons\n\n${bullets(
        lessons.map(({ title, path, summary }) => `${title}: ${summary} ${address(path)}`),
      )}`,
    published.length > 0 &&
      `## Articles\n\n${published
        .map(
          ({ title, slug, description, answer }) =>
            `### ${title}\n\n${address(`/blog/${slug}`)}\n\n${description}\n\n${answer}`,
        )
        .join('\n\n')}`,
    `## Using this content\n\n${guidance}`,
  ];
  return `${sections.filter(Boolean).join('\n\n')}\n`;
}

export function textResponse(text: string): Response {
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
