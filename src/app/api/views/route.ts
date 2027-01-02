import { z } from 'zod';
import { loadPublicLessonBySlug } from '@/content/cms-readers';
import { isBot, recordChapterView } from '@/lib/chapter-views';

const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const bodySchema = z.object({ course: slug, lesson: slug });

/** The same empty answer whatever happens, so the endpoint tells a caller nothing. */
const done = () => new Response(null, { status: 204 });

function fromThisSite(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin)) return false;
  return new URL(origin).host === request.headers.get('host');
}

export async function POST(request: Request) {
  const userAgent = request.headers.get('user-agent') ?? '';
  // Vercel sets this header itself, so a visitor cannot choose the address on the live site.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  if (!fromThisSite(request) || isBot(userAgent) || !ip) return done();

  const text = await request.text();
  if (text.length > 400) return done();

  try {
    const body = bodySchema.safeParse(JSON.parse(text));
    if (!body.success) return done();
    // Only chapters that can be read are counted.
    const lesson = await loadPublicLessonBySlug(body.data.course, body.data.lesson);
    if (lesson?.status !== 'published') return done();
    await recordChapterView({
      course: body.data.course,
      lesson: body.data.lesson,
      ip,
      userAgent,
    });
  } catch (error) {
    // A lost count must never affect the reader. The message carries no visitor details.
    console.error(error instanceof Error ? error.message : 'Chapter view was not recorded.');
  }
  return done();
}
