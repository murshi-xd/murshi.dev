import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import { personStructuredData, siteStructuredData } from '@/lib/site';

afterEach(cleanup);

describe('HomePage', () => {
  it('publishes an accurate site-wide Person and WebSite structured data graph', () => {
    const graph = siteStructuredData['@graph'];

    expect(graph[0]).toEqual(personStructuredData);
    expect(personStructuredData.name).toBe('Muhammed Murshid');
    expect(personStructuredData.jobTitle).toBe('Lead Software Engineer');
    expect(personStructuredData.url).toBe('https://murshi.dev');
    expect(personStructuredData.sameAs).toContain('https://github.com/murshi-xd');
    expect(personStructuredData.sameAs).toContain('https://linkedin.com/in/murshidpp');
    expect(personStructuredData.alumniOf.map((school) => school.name)).toContain('University of Central Lancashire');
    expect(JSON.stringify(graph[1])).toContain('"publisher":{"@id":"https://murshi.dev/#person"}');
  });

  it('introduces Muhammed and his engineering work before the learning platform', async () => {
    render(await HomePage());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Muhammed Murshid.',
    );
    expect(within(screen.getByRole('main')).getByText('Think like an engineer. Build with AI.')).toBeInTheDocument();
    expect(screen.getByText(/I build dependable AI systems and full-stack software/)).toBeInTheDocument();
    // The opening is the name, the tagline and one sentence: no second paragraph.
    expect(screen.queryByText(/My focus is building/)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Software, data and applied AI.' })).toBeInTheDocument();
    // The homepage only introduces Muhammed; the journey and skills are on the About page.
    expect(screen.getByRole('link', { name: 'More about me' })).toHaveAttribute('href', '/about');
    expect(screen.queryByRole('heading', { name: 'Professional journey' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'An engineering toolkit across the stack.' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Four layers of a dependable AI system' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Engineering is more than writing code.' })).toBeInTheDocument();
  });

  it('combines the platform explanation and four learning paths in one section', async () => {
    render(await HomePage());

    expect(screen.getByRole('heading', { name: 'Engineering is more than writing code.' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Build understanding. Then build systems.' })).not.toBeInTheDocument();
    const learningSection = screen.getByRole('heading', { name: 'Engineering is more than writing code.' }).closest('section');
    expect(learningSection).not.toBeNull();
    const learningSectionQueries = within(learningSection as HTMLElement);
    for (const title of [
      'AI Engineering',
      'System Design & Architecture',
      'AI-Assisted Software Engineering',
      'Cloud & Production Engineering',
    ]) {
      expect(learningSectionQueries.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Explore all learning paths' })).toHaveAttribute('href', '/learn');
  });

  it('keeps the primary navigation focused on the intended destinations', async () => {
    render(await HomePage());

    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    expect(navigation.getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/learn');
    expect(navigation.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(navigation.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
    expect(navigation.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(navigation.getByRole('link', { name: /Get in touch/i })).toHaveAttribute('href', '/#contact');
    // The bar holds the menu alone: no place or clock beside it.
    expect(document.querySelector('.site-header')).not.toHaveTextContent(/Preston|\d{2}:\d{2}/);

    expect(navigation.queryByRole('link', { name: 'Courses' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Engineering notes' })).not.toBeInTheDocument();
    expect(navigation.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();

    // The menu is always in view, so the footer links only to what it doesn't hold.
    const footer = within(screen.getByRole('navigation', { name: 'Footer navigation' }));
    expect(
      footer.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Resources', '/resources'],
      ['Cookies', '/cookies'],
    ]);
  });

  it('goes back to a section when its menu link is followed a second time', async () => {
    render(await HomePage());
    const contact = document.getElementById('contact') as HTMLElement;
    contact.scrollIntoView = vi.fn();
    const link = within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole(
      'link',
      { name: 'Get in touch' },
    );

    window.history.replaceState(null, '', '/#contact');
    fireEvent.click(link, { metaKey: true });
    expect(contact.scrollIntoView).not.toHaveBeenCalled();
    fireEvent.click(link);
    expect(contact.scrollIntoView).toHaveBeenCalledTimes(1);

    window.history.replaceState(null, '', '/');
  });

  it('links to the projects and learning sections from the hero', async () => {
    render(await HomePage());

    expect(screen.getByRole('link', { name: 'Explore my work' })).toHaveAttribute('href', '/projects');
    expect(screen.getAllByRole('link', { name: 'Read case study' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Explore learning paths' })).toHaveAttribute('href', '/learn');
    expect(screen.getByRole('heading', { name: 'Always learning. Always building.' })).toBeInTheDocument();
  });
});
