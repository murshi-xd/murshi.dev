import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Clock3, Eye } from 'lucide-react';
import page from '@/components/shared/page.module.css';
import reading from '@/components/shared/reading.module.css';
import { SourceList } from '@/components/shared/SourceList';
import type { Lesson, LessonBlock as LessonBlockContent } from '@/content/lessons';
import { CourseOutlineButton } from './CourseOutlineButton';
import { LessonCodeBlock } from './LessonCodeBlock';
import { LessonBars } from './LessonBars';
import { LessonDrawing } from './LessonDrawing';
import { LessonMath } from './LessonMath';
import { LessonScene } from './LessonScene';
import { LessonVisualBlock } from './LessonVisualBlock';
import { LessonWorkedExample } from './LessonWorkedExample';
import styles from './lesson.module.css';

type LessonLink = { slug: string; title: string };

/** One block of a lesson: text sits in the reading column, figures use the full width. */
function LessonBlock({ block }: { block: LessonBlockContent }) {
  switch (block.type) {
    case 'lead':
      return <p className={reading.lead}>{block.text}</p>;
    case 'heading':
      return block.level === 'h2' ? (
        <h2 className={reading.heading}>{block.text}</h2>
      ) : (
        <h3 className={reading.subheading}>{block.text}</h3>
      );
    case 'paragraph':
      return <p className={reading.paragraph}>{block.text}</p>;
    case 'code':
      return <LessonCodeBlock block={block} />;
    case 'list': {
      const items = block.items.map((item) => <li key={item}>{withLead(item)}</li>);
      return block.style === 'ordered' ? (
        <ol role="list" className={reading.list}>
          {items}
        </ol>
      ) : (
        <ul role="list" className={reading.list}>
          {items}
        </ul>
      );
    }
    case 'architecture':
    case 'interactive_diagram':
    case 'process_flow':
    case 'infographic':
    case 'diagram':
    case 'chart':
    case 'knowledge_check':
    case 'practice':
      return <LessonVisualBlock block={block} />;
    case 'worked_example':
      return <LessonWorkedExample block={block} />;
    case 'scene':
      return <LessonScene block={block} />;
    case 'drawing':
      return <LessonDrawing block={block} />;
    case 'bars':
      return <LessonBars block={block} />;
    case 'math':
      return <LessonMath block={block} />;
    case 'image': {
      const storageBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
      const encodedAssetPath = block.assetPath.split('/').map(encodeURIComponent).join('/');
      const imageSrc = storageBaseUrl
        ? `${storageBaseUrl}/storage/v1/object/public/lesson-media/${encodedAssetPath}`
        : `/lesson-assets/${encodedAssetPath}`;

      return (
        <figure className="lesson-visual lesson-image">
          <div className="lesson-image-frame">
            <Image
              src={imageSrc}
              alt={block.alt}
              width={block.width}
              height={block.height}
              sizes="(max-width: 768px) 100vw, 860px"
              className="lesson-image-media"
            />
          </div>
          {block.caption ? (
            <figcaption className="lesson-image-caption">{block.caption}</figcaption>
          ) : null}
          {block.description ? (
            <details className="lesson-image-description">
              <summary>Read image description</summary>
              <p>{block.description}</p>
            </details>
          ) : null}
        </figure>
      );
    }
    case 'callout':
      return (
        <aside className={reading.callout} data-tone={block.tone}>
          <h3>{block.title}</h3>
          <p>{block.text}</p>
        </aside>
      );
  }
}

type Props = {
  course: {
    slug: string;
    title: string;
    /** The course's modules, for the outline that opens beside the chapter. */
    modules?: { title: string; lessons: { slug: string; title: string; status: string }[] }[];
  };
  lesson: Lesson;
  previousLesson?: LessonLink;
  nextLesson?: LessonLink;
  /** True while a teaching revision is being previewed before it is published. */
  reviewPreview?: boolean;
  /** How many reads the chapter has had; left out where that is not known. */
  views?: number | null;
};

/** A list item may open with a bold lead, written `**Lead.** and then the rest`. */
function withLead(item: string) {
  const parts = /^\*\*(.+?)\*\*\s*(.*)$/s.exec(item);
  if (!parts) return item;
  return (
    <>
      <strong>{parts[1]}</strong> {parts[2]}
    </>
  );
}

/**
 * The blocks a chapter shows for now: the exercise and the quiz are left out, along with a
 * heading that only introduces one of them. The lesson keeps them, ready to show again.
 */
function readingBlocks<Block extends { type: string }>(blocks: Block[]): Block[] {
  const left = (block?: Block) => block?.type === 'practice' || block?.type === 'knowledge_check';
  return blocks.filter(
    (block, index) => !left(block) && !(block.type === 'heading' && left(blocks[index + 1])),
  );
}

/**
 * A lesson, laid out for reading: the text keeps to a comfortable width, diagrams and code
 * run wider in the same column, and what the lesson covers stays in view at the side.
 */
export function LessonView({
  course,
  lesson,
  previousLesson,
  nextLesson,
  reviewPreview = false,
  views,
}: Props) {
  const isAvailable = lesson.status === 'published';
  const lessonHref = (slug: string) => `/courses/${course.slug}/lessons/${slug}`;
  // The chapters that can be read, grouped as the course groups them.
  const outline = (course.modules ?? [])
    .map((module) => ({
      title: module.title,
      lessons: module.lessons
        .filter((item) => item.status === 'published')
        .map((item) => ({ slug: item.slug, title: item.title })),
    }))
    .filter((group) => group.lessons.length > 0);

  return (
    <div className={page.page}>
      <header className={reading.opening}>
        <div className={page.inner}>
          <Link href={`/courses/${course.slug}`} className={page.back}>
            <ArrowLeft size={16} aria-hidden="true" /> {course.title}
          </Link>
          <div className={reading.title}>
            <p className={reading.meta}>
              {/* A chapter that can be read needs no label saying so. */}
              {isAvailable ? null : <span className={page.status}>Coming soon</span>}
              <span className={reading.readingTime}>
                <Clock3 size={16} aria-hidden="true" /> {lesson.durationMinutes} min read
              </span>
              {views ? (
                <span className={reading.readingTime}>
                  <Eye size={16} aria-hidden="true" /> {views.toLocaleString('en-GB')}{' '}
                  {views === 1 ? 'read' : 'reads'}
                </span>
              ) : null}
            </p>
            <h1>{lesson.title}</h1>
            <p className={reading.intro}>{lesson.summary}</p>
            {reviewPreview ? (
              <p className={reading.notice} data-tone="review">
                Teaching revision preview · not yet applied to the published Supabase lesson
              </p>
            ) : null}
            {!isAvailable ? (
              <p className={reading.notice}>
                This lesson is being prepared and will be available soon.
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <div className={reading.body}>
        <div className={page.inner}>
          <div className={`${reading.columns} ${reading.notesFirst}`}>
            <article aria-labelledby="lesson-content-title" className={reading.reading}>
              <h2 id="lesson-content-title" className="sr-only">
                Lesson content
              </h2>
              <div className={reading.blocks}>
                {readingBlocks(lesson.blocks).map((block, index) => (
                  <LessonBlock key={`${block.type}-${index}`} block={block} />
                ))}
              </div>
              <div className={reading.references}>
                <h2>References and further reading</h2>
                <SourceList sources={lesson.sources} />
              </div>
            </article>

            <aside className={reading.aside}>
              <div className={reading.asideBlock}>
                <h2>In this lesson</h2>
                <ul role="list" className={reading.points}>
                  {lesson.outcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
              </div>
              <div className={reading.asideBlock}>
                <CourseOutlineButton
                  course={{ slug: course.slug, title: course.title }}
                  groups={outline}
                  current={lesson.slug}
                />
              </div>
            </aside>
          </div>

          <nav aria-label="Lesson navigation" className={styles.lessonNav}>
            {previousLesson ? (
              <Link
                href={lessonHref(previousLesson.slug)}
                aria-label={`Previous lesson: ${previousLesson.title}`}
              >
                <span className={styles.navLabel}>
                  <ArrowLeft size={16} aria-hidden="true" /> Previous lesson:
                </span>
                <span className={styles.navTitle}>{previousLesson.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <Link
                href={lessonHref(nextLesson.slug)}
                aria-label={`Next lesson: ${nextLesson.title}`}
                className={styles.navNext}
              >
                <span className={styles.navLabel}>
                  Next lesson: <ArrowRight size={16} aria-hidden="true" />
                </span>
                <span className={styles.navTitle}>{nextLesson.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
