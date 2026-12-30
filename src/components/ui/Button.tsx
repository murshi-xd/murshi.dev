import { Button as OnceButton } from "@once-ui-system/core";
import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<typeof OnceButton>, "variant"> & {
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: Props) {
  return (
    <OnceButton
      variant={variant}
      rounded
      className={`murshi-button ${className}`}
      {...props}
    >
      {children}
    </OnceButton>
  );
}
