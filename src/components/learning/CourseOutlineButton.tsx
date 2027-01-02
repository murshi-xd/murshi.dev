'use client';

import Link from 'next/link';
import { ArrowUpRight, PanelLeftOpen } from 'lucide-react';
import { type MouseEvent, useCallback, useRef, useState } from 'react';
import page from '@/components/shared/page.module.css';
import { SlidePanel } from '@/components/shared/SlidePanel';
import panel from '@/components/shared/slide-panel.module.css';

export type OutlineGroup = {
  title: string;
  lessons: { slug: string; title: string }[];
};

type Props = {
  course: { slug: string; title: string };
  /** The chapters that can be read, grouped as the course groups them. */
  groups: OutlineGroup[];
  /** The chapter being read, which is marked in the list. */
  current: string;
};

/**
 * Opens the course outline beside the chapter, so a reader can move to another chapter without
 * going back to the course page. It is a real link to that page, which a modified click, or a
 * browser with scripts off, still follows.
 */
export function CourseOutlineButton({ course, groups, current }: Props) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const closed = useCallback(() => setOpen(false), []);
  const numbered = groups.flatMap((group) => group.lessons).map((lesson) => lesson.slug);

  const choose = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <Link
        ref={opener}
        href={`/courses/${course.slug}`}
        className={page.moreLink}
        aria-haspopup="dialog"
        onClick={choose}
      >
        View course outline <PanelLeftOpen size={16} aria-hidden="true" />
      </Link>

      {open ? (
        <SlidePanel
          side="left"
          eyebrow="Course outline"
          title={course.title}
          onClose={closed}
          returnFocus={opener}
        >
          {(close) => (
            <nav aria-label="Course outline" className={panel.outline}>
              {groups.map((group) => (
                <section key={group.title}>
                  <h3>{group.title}</h3>
                  <ol role="list">
                    {group.lessons.map((lesson) => (
                      <li key={lesson.slug}>
                        <Link
                          href={`/courses/${course.slug}/lessons/${lesson.slug}`}
                          aria-current={lesson.slug === current ? 'page' : undefined}
                          onClick={close}
                        >
                          <span aria-hidden="true">
                            {String(numbered.indexOf(lesson.slug) + 1).padStart(2, '0')}
                          </span>
                          {lesson.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
              <Link href={`/courses/${course.slug}`} className={panel.whole} onClick={close}>
                Full course page <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </nav>
          )}
        </SlidePanel>
      ) : null}
    </>
  );
}
