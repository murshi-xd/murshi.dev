import type { HTMLAttributes } from 'react';
type Props = HTMLAttributes<HTMLDivElement>;
export function Container({ className = '', ...props }: Props) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10 ${className}`} {...props} />;
}
