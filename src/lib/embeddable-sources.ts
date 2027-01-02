/**
 * Reference sites whose pages may be shown inside the reading panel.
 *
 * A site belongs here only if it allows other sites to frame its pages: it must not send
 * `X-Frame-Options`, nor a `frame-ancestors` rule that leaves us out. Check with
 * `curl -sI <url>` before adding one. Every host listed is also allowed as a frame in the
 * content security policy, so keep the list short and specific.
 */
export const EMBEDDABLE_HOSTS = [
  'en.wikipedia.org',
  'docs.python.org',
  'developers.openai.com',
  'genai.owasp.org',
] as const;

/** Whether a reference can open inside the reading panel, rather than only in a new tab. */
export function canEmbed(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && (EMBEDDABLE_HOSTS as readonly string[]).includes(hostname);
  } catch {
    return false;
  }
}
