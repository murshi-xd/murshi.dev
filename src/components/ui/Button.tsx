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

/** The site's pill button. It does not submit a form unless `type` says so. */
export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`brand-button ${variants[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
