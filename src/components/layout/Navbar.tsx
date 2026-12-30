import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Row } from "@once-ui-system/core/components/Row";
import { Text } from "@once-ui-system/core/components/Text";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import styles from "./Navbar.module.css";

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/blog", label: "Blog" },
  { href: "/projects", label: "Projects" },
  { href: "/#about", label: "About" },
];

function Brand() {
  return (
    <Link href="/" className={styles.brandLink} aria-label="Murshi.dev home">
      <Image
        src="/portfolio/murshi-mark.png"
        width={46}
        height={31}
        alt=""
        aria-hidden="true"
        priority
        className={styles.brandMark}
      />
      <span className={styles.brandWordmark}>
        murshi<span>.dev</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  return (
    <header className={styles.siteHeader}>
      <Container>
        <Row className={styles.siteNav} fillWidth vertical="center" horizontal="between" gap="24" background="surface" border="neutral-alpha-weak" radius="full" paddingX={20} paddingY={10}>
          <Brand />
          <Row as="nav" aria-label="Main navigation" className={styles.siteNavLinks} vertical="center" gap="24">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={styles.siteNavLink}>
                <Text as="span" textVariant="label-default-s">
                  {link.label}
                </Text>
              </Link>
            ))}
            <Button href="/#contact" size="s" className={styles.siteNavCta} suffixIcon="arrowUpRight">
              Get in touch
            </Button>
          </Row>
          <details className={styles.mobileMenu}>
            <summary aria-label="Toggle navigation menu">
              Menu <span aria-hidden="true">⌄</span>
            </summary>
            <nav aria-label="Mobile navigation" className={styles.mobileMenuPanel}>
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
        </Row>
      </Container>
    </header>
  );
}
