import Link from 'next/link';
import { Container } from '@/components/ui/Container';

const links = [
  { href: '/learn', label: 'Learn' },
  { href: '/courses', label: 'Courses' },
  { href: '/notes', label: 'Engineering notes' },
  { href: '/projects', label: 'Projects' },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-navy/90 backdrop-blur-xl">
      <Container className="flex min-h-16 flex-col items-center justify-between gap-3 py-3 sm:flex-row sm:gap-6">
        <Link
          href="/"
          className="font-heading text-lg font-bold tracking-tight text-white"
          aria-label="Murshi.dev home"
        >
          murshi<span className="text-blue-400">.dev</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:w-auto sm:justify-end sm:gap-6"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs text-brand-slate transition-colors hover:text-white sm:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
