import { Column } from "@once-ui-system/core";
import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<typeof Column>, "children"> & {
  children?: ReactNode;
};

export function Container({ children, className = "", ...props }: Props) {
  return (
    <Column
      fillWidth
      maxWidth="1160px"
      marginX="auto"
      className={`mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10 ${className}`}
      {...props}
    >
      {children}
    </Column>
  );
}
