import Link from 'next/link';
import { Container } from '@/components/ui/Container';

const links = [
  { href: '/learn', label: 'Learn' },
  { href: '/courses', label: 'Courses' },
  { href: '/notes', label: 'Engineering notes' },
  { href: '/projects', label: 'Projects' },
  { href: '/resources', label: 'Resources' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-navy/90 backdrop-blur-xl">
      <Container className="flex min-h-16 flex-col items-center justify-between gap-3 py-3 sm:flex-row sm:gap-6">
        <Link
          href="/"
          className="shrink-0 font-heading text-lg font-bold tracking-tight text-white"
          aria-label="Murshi.dev home"
        >
          murshi<span className="text-blue-400">.dev</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex w-full items-center justify-start gap-5 overflow-x-auto whitespace-nowrap pb-1 sm:w-auto sm:justify-end sm:gap-5 sm:pb-0"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 text-xs text-brand-slate transition-colors hover:text-white focus-visible:text-white sm:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
