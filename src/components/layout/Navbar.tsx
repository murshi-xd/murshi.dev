import Link from 'next/link';
import { Container } from '@/components/ui/Container';
const links = [{ href: '/learn', label: 'Learn' }, { href: '/courses', label: 'Courses' }, { href: '/notes', label: 'Engineering Notes' }, { href: '/projects', label: 'Projects' }];
export function Navbar() {
  return <header className="border-b border-white/10 bg-brand-navy/95"><Container className="flex min-h-16 items-center justify-between gap-6"><Link href="/" className="font-heading text-lg font-bold tracking-tight text-white" aria-label="Murshi.dev home">murshi<span className="text-blue-400">.dev</span></Link><nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">{links.map((link) => <Link key={link.href} href={link.href} className="text-sm text-brand-slate transition-colors hover:text-white">{link.label}</Link>)}</nav></Container></header>;
}
