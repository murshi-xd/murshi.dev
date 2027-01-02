'use client';

// This replaces the root layout, so it carries its own styles and avoids shared components.
const styles = `
  body { margin: 0; background: #090b10; color: #fff; font-family: Inter, 'Segoe UI', system-ui, sans-serif; }
  main { box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; min-height: 100vh; max-width: 42rem; margin: 0 auto; padding: 2rem; }
  h1 { margin: 0; font-size: clamp(2.25rem, 6vw, 3.5rem); font-weight: 600; letter-spacing: -0.04em; line-height: 1.05; }
  p { margin: 1.25rem 0 0; color: #e0e0e0; font-size: 1.125rem; line-height: 1.5; }
  .actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 2rem; }
  .actions > * { box-sizing: border-box; display: inline-flex; min-height: 3rem; align-items: center; padding: 0 1.25rem; border: 1px solid rgb(255 255 255 / 10%); border-radius: 999px; background: rgb(22 25 32 / 78%); color: #fff; font-family: inherit; font-size: .9375rem; font-weight: 600; text-decoration: none; cursor: pointer; }
  .actions > button { border-color: transparent; background: #f5f7fa; color: #0b0d12; }
  .actions > :focus-visible { outline: 2px solid #22d3ee; outline-offset: 4px; }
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
