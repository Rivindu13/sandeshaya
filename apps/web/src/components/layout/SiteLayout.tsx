import React, { Suspense } from "react";
import { Masthead } from "./Masthead";
import { CategoryNav } from "./CategoryNav";
import { Footer } from "./Footer";
import { Container } from "@/design-system/primitives/Container";

export interface SiteLayoutProps {
  children: React.ReactNode;
}

export const SiteLayout: React.FC<SiteLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Newspaper Header & Masthead */}
      <Masthead />

      {/* Sticky Category Navigation */}
      <Suspense
        fallback={
          <nav
            aria-label="Loading navigation"
            className="h-12 border-b border-border bg-card"
          />
        }
      >
        <CategoryNav />
      </Suspense>

      {/* Main Content Landmark */}
      <Container
        as="main"
        id="main-content"
        tabIndex={-1}
        className="flex-1 py-6 sm:py-8 focus:outline-none"
      >
        {children}
      </Container>

      {/* Site Footer */}
      <Footer />
    </div>
  );
};
