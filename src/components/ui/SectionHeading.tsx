import { Column } from "@once-ui-system/core/components/Column";
import { Heading } from "@once-ui-system/core/components/Heading";
import { Row } from "@once-ui-system/core/components/Row";
import { Text } from "@once-ui-system/core/components/Text";
import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  className = "",
}: Props) {
  return (
    <Column as="header" fillWidth gap="20" className={`section-heading ${className}`}>
      {eyebrow ? (
        <Text
          as="p"
          textVariant="label-strong-s"
          onBackground="brand-strong"
          className="section-heading-eyebrow"
        >
          {eyebrow}
        </Text>
      ) : null}
      <Row className="section-heading-main" fillWidth vertical="end" horizontal="between" gap="24">
        <Heading as="h2" textVariant="display-strong-l" onBackground="neutral-strong">
          {title}
        </Heading>
        {description ? (
          <Text
            as="div"
            textVariant="body-default-m"
            onBackground="neutral-weak"
            className="section-heading-description"
          >
            {description}
          </Text>
        ) : null}
      </Row>
    </Column>
  );
}
