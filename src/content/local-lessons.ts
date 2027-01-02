import type { Lesson } from './lessons';
import { understandingComputersLessons } from './understanding-computers-lessons';

/**
 * Chapters that are written in this repository and not yet in the database. They are shown
 * only by the development server (`npm run dev`), so they can be read and improved on a
 * developer's machine. A build for the live site never includes them.
 */
export function getLocalLessons(): Lesson[] {
  return process.env.NODE_ENV === 'development' ? understandingComputersLessons : [];
}

export function getLocalLesson(courseSlug: string, lessonSlug: string): Lesson | undefined {
  return getLocalLessons().find(
    (lesson) => lesson.courseSlug === courseSlug && lesson.slug === lessonSlug,
  );
}
