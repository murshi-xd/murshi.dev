import { Button as OnceButton } from "@once-ui-system/core/components/Button";
import type { AnchorProps as OnceAnchorProps, ButtonProps as OnceButtonProps } from "@once-ui-system/core/components/Button";
import type { ReactNode } from "react";

type MurshiVariant = "primary" | "secondary" | "ghost";

type Props =
  | (Omit<OnceButtonProps, "variant"> & {
      variant?: MurshiVariant;
      href?: never;
      children?: ReactNode;
    })
  | (Omit<OnceAnchorProps, "variant"> & {
      variant?: MurshiVariant;
      href: string;
      children?: ReactNode;
    });

export function Button(props: Props) {
  if (typeof props.href === "string") {
    const { href, variant = "primary", className = "", children, ...rest } = props;
    return (
      <OnceButton
        href={href}
        variant={variant}
        rounded
        className={`murshi-button ${className}`}
        {...rest}
      >
        {children}
      </OnceButton>
    );
  }

  const { variant = "primary", className = "", children, ...rest } = props;
  return (
    <OnceButton
      variant={variant}
      rounded
      className={`murshi-button ${className}`}
      {...rest}
    >
      {children}
    </OnceButton>
  );
}
