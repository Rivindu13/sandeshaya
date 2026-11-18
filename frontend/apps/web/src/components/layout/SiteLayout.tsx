import React, { Suspense } from "react";
import { Masthead } from "./Masthead";
import { CategoryNav } from "./CategoryNav";
import { Footer } from "./Footer";
import { Container } from "@/design-system/primitives/Container";
import type { WeatherData } from "@/features/weather/types";

export interface SiteLayoutProps {
  children: React.ReactNode;
  weather?: WeatherData | null;
}

export const SiteLayout: React.FC<SiteLayoutProps> = ({ children, weather = null }) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Newspaper Header & Masthead */}
      <Masthead weather={weather} />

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
