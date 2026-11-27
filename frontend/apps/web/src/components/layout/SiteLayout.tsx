import React, { Suspense } from "react";
import { Masthead } from "./Masthead";
import { CategoryNav } from "./CategoryNav";
import { Footer } from "./Footer";
import { Container } from "@/design-system/primitives/Container";
import type { WeatherData } from "@/features/weather/types";

export interface SiteLayoutProps {
  children: React.ReactNode;
  weather?: WeatherData | null;
  /** Live weather card that loads on its own (used instead of `weather`). */
  weatherSlot?: React.ReactNode;
  /** Sponsor banner above the footer (rendered by the page layout). */
  footerAd?: React.ReactNode;
}

export const SiteLayout: React.FC<SiteLayoutProps> = ({
  children,
  weather = null,
  weatherSlot,
  footerAd,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Newspaper Header & Masthead */}
      <Masthead weather={weather} weatherSlot={weatherSlot} />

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

      {footerAd}

      {/* Site Footer */}
      <Footer />
    </div>
  );
};
