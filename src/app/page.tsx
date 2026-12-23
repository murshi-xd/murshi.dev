export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Murshi.dev is moving to its new platform.</h1>
      <p className="text-brand-slate">Continue to the existing portfolio while the new experience is being built.</p>
      <a className="rounded-lg bg-brand-blue px-5 py-3 font-semibold text-white" href="/portfolio/index.html">Open portfolio</a>
    </main>
  );
}
