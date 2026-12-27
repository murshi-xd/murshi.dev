import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
};

const variants = {
  primary: 'brand-button--primary',
  secondary: 'brand-button--secondary',
  ghost: 'brand-button--ghost',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: Props) {
  return (
    <button
      className={`brand-button ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
