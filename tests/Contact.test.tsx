import { cleanup, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import nextConfig from '../next.config';
import sitemap from '@/app/sitemap';
import { Closing } from '@/components/home/Closing';
import { contactEmail } from '@/content/contact';

afterEach(cleanup);

const address = 'muhammedmurshidpp0@gmail.com';

describe('contact on the site', () => {
  it('ends the homepage with Email me beside the other links, and nothing to fill in', () => {
    const { container } = render(<Closing />);
    const section = container.querySelector('section#contact') as HTMLElement;
    const closing = within(section);

    expect(
      closing.getByRole('heading', { level: 2, name: 'Always learning. Always building.' }),
    ).toBeInTheDocument();
    expect(
      closing.getByText(
        'I enjoy connecting with people working on AI systems, healthcare technology, data-driven products and thoughtful software engineering.',
      ),
    ).toBeInTheDocument();

    expect(closing.queryByText('Contact')).not.toBeInTheDocument();
    expect(closing.queryByRole('textbox')).not.toBeInTheDocument();
    expect(closing.queryByRole('radio')).not.toBeInTheDocument();

    const email = closing.getByRole('link', { name: 'Email me' });
    expect(email).toHaveAttribute('href', `mailto:${address}`);
    expect(contactEmail).toBe(address);
    const linkedIn = closing.getByRole('link', { name: 'LinkedIn' });
    expect(linkedIn).toHaveAttribute('href', 'https://linkedin.com/in/murshidpp');
    expect(linkedIn).toHaveAttribute('target', '_blank');
    expect(linkedIn).toHaveAttribute('rel', 'noopener noreferrer');
    expect(linkedIn.parentElement).toBe(email.parentElement);
    // GitHub is an icon in the footer, directly below.
    expect(closing.queryByRole('link', { name: 'GitHub' })).not.toBeInTheDocument();
  });
  it('has no page of its own: the old address leads to the end of the homepage', async () => {
    expect(await nextConfig.redirects?.()).toContainEqual({
      source: '/contact',
      destination: '/#contact',
      permanent: true,
    });
    expect((await sitemap()).map(({ url }) => url)).not.toContain('https://murshi.dev/contact');
  });
});
