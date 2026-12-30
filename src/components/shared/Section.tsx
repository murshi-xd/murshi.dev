import { Column } from "@once-ui-system/core/components/Column";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

type Props = {
  id?: string;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  tone?: "default" | "alternate";
};

export function Section({
  id,
  children,
  className = "",
  labelledBy,
  tone = "default",
}: Props) {
  const toneClass = tone === "alternate" ? "portfolio-section--alternate" : "";

  return (
    <Column
      as="section"
      id={id}
      aria-labelledby={labelledBy}
      fillWidth
      className={`portfolio-section ${toneClass} ${className}`}
    >
      <Container>{children}</Container>
    </Column>
  );
}
