'use client';

import Image from 'next/image';
import type { MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound, GraduationCap, LayoutGrid, MessageCircle, PenLine } from 'lucide-react';

const links = [
  { href: '/learn', label: 'Learn', icon: GraduationCap, section: ['/learn', '/courses'] },
  { href: '/blog', label: 'Blog', icon: PenLine, section: ['/blog'] },
  { href: '/projects', label: 'Projects', icon: LayoutGrid, section: ['/projects'] },
  { href: '/about', label: 'About', icon: CircleUserRound, section: ['/about'] },
  { href: '/#contact', label: 'Get in touch', icon: MessageCircle, section: [] },
];

/**
 * Following a link to the address already showing is no navigation, so the router leaves the page
 * where it is. Going back to the place it names is what the visitor asked for.
 */
function returnToPlace(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const { href, hash } = event.currentTarget;
  if (href !== window.location.href) return;

  event.preventDefault();
  if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  else window.scrollTo({ top: 0 });
}

/** The logo mark, which leads home. */
export function HomeLink() {
  const pathname = usePathname();

  return (
    <Link
      href="/"
      className="brand-link"
      aria-label="Murshi.dev home"
      onClick={returnToPlace}
      aria-current={pathname === '/' ? 'page' : undefined}
    >
      <Image
        src="/portfolio/murshi-mark.png"
        width={34}
        height={23}
        alt=""
        aria-hidden="true"
        priority
        className="brand-mark"
      />
    </Link>
  );
}

/** The site's destinations, with the current one marked. */
export function NavLinks() {
  const pathname = usePathname() ?? '';

  return links.map(({ href, label, icon: Icon, section }) => {
    const current = section.some((path) => pathname === path || pathname.startsWith(`${path}/`));
    return (
      <Link
        key={href}
        href={href}
        className="site-nav-link"
        onClick={returnToPlace}
        aria-current={current ? 'page' : undefined}
      >
        <Icon size={16} aria-hidden="true" />
        <span className="site-nav-label">{label}</span>
      </Link>
    );
  });
}
