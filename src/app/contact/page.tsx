import { createPageMetadata } from '@/lib/metadata';
import { ArrowUpRight, BriefcaseBusiness, GitBranch, Mail, MessageCircle } from 'lucide-react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';

export const metadata = createPageMetadata({
  title: 'Contact',
  description: 'Get in touch with Muhammed Murshid about engineering, AI and collaboration.',
  path: '/contact',
});

const channels = [
  {
    icon: BriefcaseBusiness,
    name: 'LinkedIn',
    description: 'Professional updates and conversations.',
    href: 'https://linkedin.com/in/murshidpp',
    action: 'Connect on LinkedIn',
  },
  {
    icon: GitBranch,
    name: 'GitHub',
    description: 'Code, repositories and project work.',
    href: 'https://github.com/murshi-xd',
    action: 'Explore GitHub',
  },
  {
    icon: MessageCircle,
    name: 'LeetCode',
    description: 'Problem-solving practice and DSA progress.',
    href: 'https://leetcode.com/u/muhammedmurshidpp/',
    action: 'View LeetCode',
  },
];

export default function ContactPage() {
  return (
    <PageLayout>
      <section className="border-b border-white/[0.07] bg-[radial-gradient(ellipse_at_80%_0%,rgba(37,99,235,0.15),transparent_42%)] py-20 sm:py-24">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-blue-300">Contact</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Let’s talk about thoughtful engineering.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
            For conversations about AI engineering, software systems, healthcare technology,
            learning content or potential collaborations, use one of the channels below.
          </p>
        </Container>
      </section>
      <section className="py-16 sm:py-20">
        <Container>
          <Card className="flex max-w-3xl flex-col gap-5 border-blue-300/20 bg-blue-400/[0.035] p-7 sm:flex-row sm:items-center sm:p-9">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-blue-300/20 bg-blue-400/10 text-blue-300">
              <Mail size={23} aria-hidden="true" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-300">Email</p>
              <h2 className="mt-2 font-heading text-xl font-semibold text-white">Start a conversation</h2>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                Email is the most direct way to get in touch.
              </p>
              <a
                href="mailto:muhammedmurshidpp0@gmail.com"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white"
              >
                muhammedmurshidpp0@gmail.com <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </Card>
          <div className="mt-5 grid max-w-3xl gap-3 md:grid-cols-3">
            {channels.map(({ icon: Icon, name, description, href, action }) => (
              <Card key={name} className="flex h-full flex-col border-white/10 p-5">
                <Icon size={21} className="text-blue-300" aria-hidden="true" />
                <h2 className="mt-5 font-heading text-base font-semibold text-white">{name}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">{description}</p>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-white"
                >
                  {action} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
