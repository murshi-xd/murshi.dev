import type { ReactNode } from 'react';
type Props = { eyebrow?: string; title: string; description?: ReactNode; className?: string };
export function SectionHeading({ eyebrow, title, description, className = '' }: Props) {
  return <header className={`max-w-2xl space-y-3 ${className}`}>
    {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">{eyebrow}</p> : null}
    <h2 className="font-heading text-3xl font-semibold tracking-tight text-brand-off-white sm:text-4xl">{title}</h2>
    {description ? <div className="text-base leading-7 text-brand-slate">{description}</div> : null}
  </header>;
}
