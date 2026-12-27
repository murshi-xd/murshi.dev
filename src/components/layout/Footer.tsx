import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';

const footerLinks = [
  { href: '/learn', label: 'Learn' },
  { href: '/blog', label: 'Blog' },
  { href: '/projects', label: 'Projects' },
  { href: '/#about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
  { href: '/cookies', label: 'Cookie notice' },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <Container className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="brand-link" aria-label="Murshi.dev home">
            <Image
              src="/portfolio/murshi-mark.png"
              width={36}
              height={25}
              alt=""
              aria-hidden="true"
              className="brand-mark"
            />
            <span className="brand-wordmark">
              murshi<span>.dev</span>
            </span>
          </Link>
          <p>Think like an engineer. Build with AI.</p>
          <p className="site-footer-copyright">
            © {new Date().getFullYear()} Muhammed Murshid
          </p>
        </div>
        <nav aria-label="Footer navigation" className="site-footer-links">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <CookieSettingsButton />
        </nav>
      </Container>
    </footer>
  );
}
