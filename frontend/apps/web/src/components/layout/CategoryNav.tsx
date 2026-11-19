"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { IconButton } from "@/components/ui";
import { MobileDrawer } from "./MobileDrawer";
import { ThemeToggle } from "./ThemeToggle";

export const CategoryNav: React.FC = () => {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isHomeActive = pathname === PUBLIC_ROUTES.HOME;
  const isSearchActive = pathname === PUBLIC_ROUTES.SEARCH;

  return (
    <>
      <nav
        aria-label="පුවත් අංශ සංචලනය (Category Navigation)"
        className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md shadow-xs"
        data-testid="category-nav"
        data-theme="dark"
      >
        <div className="mx-auto flex items-center justify-between px-4 sm:px-6 md:px-[2cm]">
          {/* Mobile hamburger & brand name */}
          <div className="flex items-center lg:hidden py-2">
            <IconButton
              id="mobile-nav-toggle"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-navigation-drawer"
              variant="ghost"
              size="md"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </IconButton>
            <Link
              href={PUBLIC_ROUTES.HOME}
              className="ml-2 font-bold text-primary text-xl tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
              aria-label="සන්දේශය - මුල් පිටුව"
            >
              සන්දේශය
            </Link>
          </div>

          {/* Desktop categories */}
          <div
            className="hidden lg:flex items-center space-x-1 overflow-x-auto py-2 scrollbar-none"
            role="menubar"
            aria-label="News Categories"
          >
            {/* Home Tab */}
            <Link
              href={PUBLIC_ROUTES.HOME}
              role="menuitem"
              aria-current={isHomeActive ? "page" : undefined}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isHomeActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              මුල් පිටුව
            </Link>

            {/* Category Tabs */}
            {CATEGORIES.map((cat) => {
              const href = PUBLIC_ROUTES.CATEGORY(cat.slug);
              const isActive = pathname === href || pathname?.startsWith(`${href}/`);

              return (
                <Link
                  key={cat.slug}
                  href={href}
                  role="menuitem"
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-foreground/90 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {cat.nameSinhala}
                </Link>
              );
            })}
          </div>

          {/* Search Trigger */}
          <div className="flex items-center py-2">
            <Link
              href={PUBLIC_ROUTES.SEARCH}
              aria-current={isSearchActive ? "page" : undefined}
              aria-label="පුවත් සොයන්න (Search news)"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSearchActive
                  ? "bg-secondary text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <svg
                className="h-4 w-4 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Accessible Off-Canvas Mobile Drawer */}
      <MobileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
};
