"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { IconButton } from "@/components/ui";
import { MobileDrawer } from "./MobileDrawer";

export const CategoryNav: React.FC = () => {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Mobile hamburger */}
          <div className="flex items-center lg:hidden py-2.5">
            <IconButton
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open navigation menu"
              variant="ghost"
              size="md"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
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
              className="ml-3 font-bold text-primary text-lg"
            >
              සන්දේශය
            </Link>
          </div>

          {/* Desktop categories */}
          <div className="hidden lg:flex items-center space-x-1 overflow-x-auto py-2">
            <Link
              href={PUBLIC_ROUTES.HOME}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                pathname === "/"
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              මුල් පිටුව
            </Link>
            {CATEGORIES.map((cat) => {
              const href = PUBLIC_ROUTES.CATEGORY(cat.slug);
              const isActive = pathname === href;
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-secondary"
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
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary transition-colors"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <span className="hidden sm:inline">සොයන්න</span>
            </Link>
          </div>
        </div>
      </nav>

      <MobileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
};
