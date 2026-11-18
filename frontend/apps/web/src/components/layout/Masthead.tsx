import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES, ADMIN_ROUTES } from "@/constants/routes";
import { ClientDate } from "./ClientDate";
import { WeatherCard } from "@/features/weather/components/WeatherCard";
import type { WeatherData } from "@/features/weather/types";

export interface MastheadProps {
  weather?: WeatherData | null;
}

export const Masthead: React.FC<MastheadProps> = ({ weather = null }) => {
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
        <div className="mx-auto flex items-center justify-between px-4 py-1.5 text-xs text-muted-foreground sm:px-6 md:px-[2cm]">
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
      <div className="bg-black">
        <div className="mx-auto flex items-center px-4 py-5 sm:px-6 sm:py-7 md:px-[2cm]">
          <Link
            href={PUBLIC_ROUTES.HOME}
            className="group inline-flex flex-col items-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm"
            aria-label="සංදේශය (Sandeshaya) Digital News - මුල් පිටුව"
          >
            <span className="text-5xl sm:text-7xl font-black leading-none tracking-wide text-white">
              සංදේශය
            </span>
            <span className="mt-2 flex gap-[3px]" aria-hidden="true">
              {"SANDESHAYA".split("").map((letter, i) => (
                <span
                  key={i}
                  className="flex h-4 w-3.5 items-center justify-center rounded-[2px] bg-white text-[10px] font-bold leading-none text-black sm:h-5 sm:w-[18px] sm:text-xs"
                >
                  {letter}
                </span>
              ))}
            </span>
            <span className="sr-only">SANDESHAYA • NATIONAL DIGITAL JOURNALISM</span>
          </Link>

          {weather && (
            <div className="ml-auto hidden w-80 md:block">
              <WeatherCard weather={weather} />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
