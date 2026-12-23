import type { ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
type Props = { id?: string; children: ReactNode; className?: string; labelledBy?: string };
export function Section({ id, children, className = '', labelledBy }: Props) {
  return <section id={id} aria-labelledby={labelledBy} className={`py-16 sm:py-20 ${className}`}><Container>{children}</Container></section>;
}
