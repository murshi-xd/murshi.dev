import type { ReactNode } from "react";
import { Column } from "@once-ui-system/core/components/Column";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-brand-blue focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Navbar />
      <Column as="main" id="main-content" fillWidth className="site-main">
        {children}
      </Column>
      <Footer />
    </>
  );
}
