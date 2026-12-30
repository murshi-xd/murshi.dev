import { Column } from "@once-ui-system/core";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Column>, "children">;

export function Container({ className = "", ...props }: Props) {
  return (
    <Column
      fillWidth
      maxWidth="1160px"
      marginX="auto"
      className={`mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10 ${className}`}
      {...props}
    />
  );
}
