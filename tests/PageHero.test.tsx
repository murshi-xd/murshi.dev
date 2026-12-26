import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHero } from '@/components/shared/PageHero';

describe('PageHero', () => {
  it('provides one named heading region with consistent supporting content', () => {
    const { container } = render(
      <PageHero
        beforeTitle={<a href="/learn">Back to learning</a>}
        eyebrow="Design system"
        title="One consistent page header"
        description="A shared hierarchy for secondary pages."
      >
        <p>Additional page context</p>
      </PageHero>,
    );

    expect(
      screen.getByRole('region', { name: 'One consistent page header' }),
    ).toHaveClass('page-hero');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'One consistent page header',
    );
    expect(screen.getByRole('link', { name: 'Back to learning' })).toHaveAttribute(
      'href',
      '/learn',
    );
    expect(container.querySelector('.page-hero-eyebrow')).toHaveTextContent('Design system');
    expect(container.querySelector('.page-hero-description')).toHaveTextContent(
      'A shared hierarchy for secondary pages.',
    );
    expect(container.querySelector('.page-hero-content')).toHaveTextContent(
      'Additional page context',
    );
  });

  it('supports a compact detail-page variant', () => {
    render(
      <PageHero className="page-hero--compact" title="Detail page title" />,
    );

    expect(
      screen.getByRole('region', { name: 'Detail page title' }),
    ).toHaveClass('page-hero--compact');
  });
});
