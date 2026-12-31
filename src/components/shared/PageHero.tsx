import { Column } from "@once-ui-system/core/components/Column";
import { Heading } from "@once-ui-system/core/components/Heading";
import { Text } from "@once-ui-system/core/components/Text";
import type { ReactNode } from "react";
import { useId } from "react";
import { Container } from "@/components/ui/Container";

type PageHeroProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  beforeTitle?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function PageHero({
  eyebrow,
  title,
  description,
  beforeTitle,
  children,
  className = "",
}: PageHeroProps) {
  const titleId = useId();

  return (
    <Column
      as="section"
      fillWidth
      gap="0"
      className={`page-hero ${className}`}
      aria-labelledby={titleId}
    >
      <Container>
        <Column fillWidth gap="16">
          {beforeTitle ? <div className="page-hero-before-title">{beforeTitle}</div> : null}
          {eyebrow ? (
            <Text
              as="div"
              textVariant="label-strong-s"
              onBackground="brand-strong"
              className="page-hero-eyebrow"
            >
              {eyebrow}
            </Text>
          ) : null}
          <Heading
            as="h1"
            id={titleId}
            textVariant="display-strong-xl"
            onBackground="neutral-strong"
            className="page-hero-title"
          >
            {title}
          </Heading>
          {description ? (
            <Text
              as="div"
              textVariant="body-default-l"
              onBackground="neutral-weak"
              className="page-hero-description"
            >
              {description}
            </Text>
          ) : null}
          {children ? <div className="page-hero-content">{children}</div> : null}
        </Column>
      </Container>
    </Column>
  );
}
