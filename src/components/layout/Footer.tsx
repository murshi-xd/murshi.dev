import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { CookieSettingsButton } from '@/components/analytics/CookieSettingsButton';
import styles from './Footer.module.css';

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
    <footer className={styles.siteFooter}>
      <Container className={styles.siteFooterInner}>
        <div className={styles.siteFooterBrand}>
          <Link href="/" className={styles.brandLink} aria-label="Murshi.dev home">
            <Image
              src="/portfolio/murshi-mark.png"
              width={36}
              height={25}
              alt=""
              aria-hidden="true"
              className={styles.brandMark}
            />
            <span className={styles.brandWordmark}>
              murshi<span>.dev</span>
            </span>
          </Link>
          <p>Think like an engineer. Build with AI.</p>
          <p className={styles.siteFooterCopyright}>
            © {new Date().getFullYear()} Muhammed Murshid
          </p>
        </div>
        <nav aria-label="Footer navigation" className={styles.siteFooterLinks}>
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
