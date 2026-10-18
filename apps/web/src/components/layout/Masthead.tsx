import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES, ADMIN_ROUTES } from "@/constants/routes";
import { ClientDate } from "./ClientDate";

export const Masthead: React.FC = () => {
  return (
    <header role="banner" className="border-b border-border bg-card">
      {/* Accessible Skip-to-Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-ring"
      >
        මුල් අන්තර්ගතය වෙත යන්න (Skip to main content)
      </a>

      {/* Top Utility Bar */}
      <div className="border-b border-border/60 bg-muted/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex items-center flex-wrap gap-x-2">
            <span className="font-medium text-foreground">
              <ClientDate />
            </span>
            <span className="text-border" aria-hidden="true">
              •
            </span>
            <span className="hidden sm:inline">
              ශ්‍රී ලංකා සම්මත වේලාව (Colombo, Sri Lanka)
            </span>
            <span className="sm:hidden">Colombo, LK</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={PUBLIC_ROUTES.SEARCH}
              className="hover:text-primary transition-colors flex items-center gap-1 font-medium sm:hidden"
              aria-label="Search articles"
            >
              <svg
                className="h-3.5 w-3.5"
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
              <span>සොයන්න</span>
            </Link>
            <Link
              href={ADMIN_ROUTES.LOGIN}
              className="hover:text-primary transition-colors font-medium flex items-center gap-1 text-xs"
            >
              <span>කර්තෘ පිවිසුම</span>
              <span className="hidden md:inline text-muted-foreground font-normal">
                (Staff Portal)
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Newspaper Masthead Branding */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-5 text-center sm:px-6 sm:py-7 lg:px-8">
        <Link
          href={PUBLIC_ROUTES.HOME}
          className="group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
          aria-label="සන්දේශය (Sandeshaya) Digital News - මුල් පිටුව"
        >
          <span className="text-4xl sm:text-6xl font-black tracking-tight text-primary transition-transform group-hover:scale-[1.01]">
            සන්දේශය
          </span>
          <span className="mt-1 text-xs sm:text-sm font-bold tracking-[0.25em] sm:tracking-[0.3em] uppercase text-foreground group-hover:text-primary transition-colors">
            SANDESHAYA • NATIONAL DIGITAL JOURNALISM
          </span>
        </Link>
        <p className="mt-2 text-xs text-muted-foreground italic max-w-lg hidden sm:block">
          &ldquo;සත්‍යය සහ සාධාරණත්වය උදෙසා අපක්ෂපාතී ජාතික පුවත් සේවාව&rdquo;
        </p>
      </div>
    </header>
  );
};
