import Link from 'next/link';
import { Container } from '@/components/ui/Container';

const footerLinks = [
  { href: '/learn', label: 'Learn' },
  { href: '/projects', label: 'Projects' },
  { href: '/resources', label: 'Resources' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-8">
      <Container className="flex flex-col gap-5 text-sm text-brand-slate sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-white">murshi.dev</p>
          <p className="text-xs">Think like an engineer. Build with AI.</p>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Muhammed Murshid
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
