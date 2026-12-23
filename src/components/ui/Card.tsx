import type { HTMLAttributes, ReactNode } from 'react';
type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode };
export function Card({ children, className = '', ...props }: Props) {
  return <div className={`rounded-2xl border border-white/10 bg-white/[0.03] p-6 ${className}`} {...props}>{children}</div>;
}
