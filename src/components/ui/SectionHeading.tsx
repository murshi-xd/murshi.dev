import type { ReactNode } from 'react';

type Props = {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  className = '',
}: Props) {
  return (
    <header className={`section-heading ${className}`}>
      {eyebrow ? <p className="section-heading-eyebrow">{eyebrow}</p> : null}
      <h2>{title}</h2>
      {description ? <div className="section-heading-description">{description}</div> : null}
    </header>
  );
}
