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
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Masthead />
      <Suspense fallback={<nav className="h-12 border-b border-border bg-card" />}>
        <CategoryNav />
      </Suspense>
      <Container as="main" className="flex-1 py-6">
        {children}
      </Container>
      <Footer />
    </div>
  );
};
