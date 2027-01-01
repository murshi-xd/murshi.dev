'use client';

// This replaces the root layout, so it carries its own styles and avoids shared components.
const styles = `
  body { margin: 0; background: #10151f; color: #f8fafc; font-family: Inter, 'Segoe UI', system-ui, sans-serif; }
  main { box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; min-height: 100vh; max-width: 42rem; margin: 0 auto; padding: 2rem; }
  h1 { margin: 0; font-size: 2.25rem; line-height: 1.2; }
  p { margin: 1.25rem 0 0; color: #94a3b8; line-height: 1.8; }
  .actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 2rem; }
  .actions > * { box-sizing: border-box; min-height: 2.75rem; padding: .75rem 1rem; border: 1px solid #475569; border-radius: .5rem; background: transparent; color: #f8fafc; font-family: inherit; font-size: .875rem; font-weight: 600; line-height: 1.25rem; text-decoration: none; cursor: pointer; }
  .actions > button { border-color: #2563eb; background: #2563eb; }
  .actions > :focus-visible { outline: 2px solid #93c5fd; outline-offset: 4px; }
`;

export default function GlobalError() {
  return (
    <html lang="en-GB">
      <body>
        <title>Something went wrong | Murshi.dev</title>
        <style>{styles}</style>
        <main>
          <h1>This page couldn’t load.</h1>
          <p>
            The problem is on our side and may be temporary. Try again, or head back to the
            homepage.
          </p>
          <div className="actions">
            <button type="button" onClick={() => window.location.reload()}>
              Try again
            </button>
            {/* A full page load, because the app itself may have failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">Go home</a>
          </div>
        </main>
      </body>
    </html>
  );
}
