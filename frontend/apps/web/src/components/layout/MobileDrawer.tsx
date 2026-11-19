"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES, ADMIN_ROUTES } from "@/constants/routes";
import { useScrollLock } from "@/hooks/useScrollLock";
import { IconButton } from "@/components/ui";

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useScrollLock(isOpen);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Auto focus the close button when opened
  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isHomeActive = pathname === PUBLIC_ROUTES.HOME;
  const isSearchActive = pathname === PUBLIC_ROUTES.SEARCH;

  return (
    <div
      id="mobile-navigation-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="සංචලන මෙනුව (Navigation Menu)"
      className="fixed inset-0 z-50 flex lg:hidden"
      data-theme="dark"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Container */}
      <div
        ref={drawerRef}
        className="relative flex flex-col w-4/5 max-w-sm bg-card border-r border-border p-6 shadow-2xl z-10 animate-in slide-in-from-left duration-250 ease-out"
      >
        {/* Header with Brand & Close Button */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <Link
            href={PUBLIC_ROUTES.HOME}
            onClick={onClose}
            className="flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            <span className="text-2xl font-black text-primary tracking-tight">
              සන්දේශය
            </span>
            <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              SANDESHAYA NEWS
            </span>
          </Link>
          <IconButton
            ref={closeBtnRef}
            onClick={onClose}
            aria-label="Close navigation menu"
            variant="ghost"
            size="sm"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </IconButton>
        </div>

        {/* Navigation Links */}
        <div className="mt-4 flex flex-col space-y-1 overflow-y-auto flex-1 pr-1">
          {/* Home Link */}
          <Link
            href={PUBLIC_ROUTES.HOME}
            onClick={onClose}
            aria-current={isHomeActive ? "page" : undefined}
            className={`px-3 py-2.5 text-base font-semibold rounded-md transition-colors flex items-center justify-between ${
              isHomeActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-secondary"
            }`}
          >
            <span>මුල් පිටුව</span>
            <span
              className={`text-xs ${isHomeActive ? "text-primary-foreground/80" : "text-muted-foreground"}`}
            >
              Home
            </span>
          </Link>

          {/* Section Divider */}
          <div className="pt-2 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-3">
              පුවත් අංශ (Categories)
            </span>
          </div>

          {/* Category Links */}
          {CATEGORIES.map((cat) => {
            const href = PUBLIC_ROUTES.CATEGORY(cat.slug);
            const isActive = pathname === href || pathname?.startsWith(`${href}/`);

            return (
              <Link
                key={cat.slug}
                href={href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`px-3 py-2 text-base font-medium rounded-md transition-colors flex items-center justify-between ${
                  isActive
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                <span>{cat.nameSinhala}</span>
                <span
                  className={`text-xs ${isActive ? "text-primary-foreground/80" : "text-muted-foreground"}`}
                >
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Utility Links */}
        <div className="mt-auto pt-4 border-t border-border flex flex-col gap-2">
          <Link
            href={PUBLIC_ROUTES.SEARCH}
            onClick={onClose}
            aria-current={isSearchActive ? "page" : undefined}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
              isSearchActive
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            <svg
              className="h-4 w-4"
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
            <span>පුවත් සොයන්න (Search)</span>
          </Link>
          <Link
            href={ADMIN_ROUTES.LOGIN}
            onClick={onClose}
            className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-primary hover:bg-accent transition-colors"
          >
            <span>කර්තෘ පිවිසුම (Staff CMS)</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
