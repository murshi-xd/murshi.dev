import 'server-only';
import { createHmac } from 'node:crypto';

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python-/i;

export function isBot(userAgent: string) {
  return !userAgent || BOTS.test(userAgent);
}

/**
 * A code that stands for one visitor for one day. It is made from the IP address and browser
 * type with a key that is different every day, so it cannot be followed from one day to the
 * next, and the address itself is never stored.
 */
export function visitorCode(secret: string, day: string, ip: string, userAgent: string) {
  const daily = createHmac('sha256', secret).update(day).digest();
  return createHmac('sha256', daily).update(`${ip}\n${userAgent}`).digest('hex');
}

/** Adds one view. It does nothing where the counter is not set up. */
export async function recordChapterView(view: {
  course: string;
  lesson: string;
  ip: string;
  userAgent: string;
}) {
  const secret = process.env.VIEW_COUNTER_SECRET?.trim();
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!secret || !projectUrl || !publishableKey) return;

  const day = new Date().toISOString().slice(0, 10);
  const response = await fetch(`${projectUrl}/rest/v1/rpc/record_chapter_view`, {
    method: 'POST',
    headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      p_key: secret,
      p_course: view.course,
      p_lesson: view.lesson,
      p_visitor: visitorCode(secret, day, view.ip, view.userAgent),
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Chapter view was not recorded: status ${response.status}.`);
}

/** A chapter's total reads, or null where they cannot be read. Refreshed once a minute. */
export async function loadChapterViews(course: string, lesson: string): Promise<number | null> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!projectUrl || !publishableKey) return null;

  const endpoint = new URL(`${projectUrl}/rest/v1/rpc/chapter_view_count`);
  endpoint.searchParams.set('p_course', course);
  endpoint.searchParams.set('p_lesson', lesson);
  try {
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    const total: unknown = await response.json();
    return typeof total === 'number' ? total : null;
  } catch {
    // The chapter reads the same without its count.
    return null;
  }
}
