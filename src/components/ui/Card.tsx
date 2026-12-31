import { Column } from "@once-ui-system/core/components/Column";
import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<typeof Column>, "children"> & {
  children: ReactNode;
};

export function Card({ children, className = "", ...props }: Props) {
  return (
    <Column
      fillWidth
      gap="16"
      padding="24"
      background="surface"
      border="neutral-alpha-weak"
      radius="l"
      className={`brand-card ${className}`}
      {...props}
    >
      {children}
    </Column>
  );
}
