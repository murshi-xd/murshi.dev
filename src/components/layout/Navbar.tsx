import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';

const links = [
  { href: '/learn', label: 'Learn' },
  { href: '/blog', label: 'Blog' },
  { href: '/projects', label: 'Projects' },
  { href: '/#about', label: 'About' },
];

function Brand() {
  return (
    <Link href="/" className="brand-link" aria-label="Murshi.dev home">
      <Image
        src="/portfolio/murshi-mark.png"
        width={46}
        height={31}
        alt=""
        aria-hidden="true"
        priority
        className="brand-mark"
      />
      <span className="brand-wordmark">
        murshi<span>.dev</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  return (
    <header className="site-header">
      <Container className="site-nav">
        <Brand />
        <nav aria-label="Main navigation" className="site-nav-links">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="site-nav-link">
              {link.label}
            </Link>
          ))}
          <Link href="/#contact" className="site-nav-cta">
            Get in touch <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
        <details className="mobile-menu">
          <summary aria-label="Toggle navigation menu">
            Menu <span aria-hidden="true">⌄</span>
          </summary>
          <nav aria-label="Mobile navigation" className="mobile-menu-panel">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
            <Link href="/#contact">
              Get in touch <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </nav>
        </details>
      </Container>
    </header>
  );
}
