import type { ReactNode } from 'react';
import { useId } from 'react';
import { Container } from '@/components/ui/Container';

type PageHeroProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  beforeTitle?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function PageHero({
  eyebrow,
  title,
  description,
  beforeTitle,
  children,
  className = '',
}: PageHeroProps) {
  const titleId = useId();

  return (
    <section className={`page-hero ${className}`} aria-labelledby={titleId}>
      <Container>
        {beforeTitle ? <div className="page-hero-before-title">{beforeTitle}</div> : null}
        {eyebrow ? <div className="page-hero-eyebrow">{eyebrow}</div> : null}
        <h1 id={titleId}>{title}</h1>
        {description ? <div className="page-hero-description">{description}</div> : null}
        {children ? <div className="page-hero-content">{children}</div> : null}
      </Container>
    </section>
  );
}
