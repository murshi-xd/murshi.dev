import { Container } from '@/components/ui/Container';
export function Footer() {
  return <footer className="border-t border-white/10 py-8"><Container className="flex flex-col gap-2 text-sm text-brand-slate sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Murshi.dev</p><p>Think like an engineer. Build with AI.</p></Container></footer>;
}
