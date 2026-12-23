import type { ButtonHTMLAttributes, ReactNode } from 'react';
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost'; children: ReactNode };
const variants = { primary: 'bg-brand-blue text-white hover:bg-blue-500', secondary: 'border border-white/15 bg-white/5 text-white hover:bg-white/10', ghost: 'text-brand-slate hover:bg-white/5 hover:text-white' };
export function Button({ variant = 'primary', className = '', children, ...props }: Props) {
  return <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${variants[variant]} ${className}`} {...props}>{children}</button>;
}
