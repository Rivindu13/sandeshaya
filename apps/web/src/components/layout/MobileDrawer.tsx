"use client";

import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES, ADMIN_ROUTES } from "@/constants/routes";
import { useScrollLock } from "@/hooks/useScrollLock";
import { IconButton } from "@/components/ui";

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative flex flex-col w-4/5 max-w-sm bg-card border-r border-border p-6 shadow-2xl z-10">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <Link
            href={PUBLIC_ROUTES.HOME}
            onClick={onClose}
            className="text-xl font-bold text-primary"
          >
            සන්දේශය
          </Link>
          <IconButton
            onClick={onClose}
            aria-label="Close navigation menu"
            variant="ghost"
            size="sm"
          >
            <span aria-hidden="true">✕</span>
          </IconButton>
        </div>

        <div className="mt-6 flex flex-col space-y-2 overflow-y-auto">
          <Link
            href={PUBLIC_ROUTES.HOME}
            onClick={onClose}
            className="px-3 py-2 text-base font-semibold rounded-md hover:bg-secondary text-foreground"
          >
            මුල් පිටුව (Home)
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={PUBLIC_ROUTES.CATEGORY(cat.slug)}
              onClick={onClose}
              className="px-3 py-2 text-base font-medium rounded-md hover:bg-secondary text-foreground flex items-center justify-between"
            >
              <span>{cat.nameSinhala}</span>
              <span className="text-xs text-muted-foreground">{cat.name}</span>
            </Link>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-border flex flex-col gap-2">
          <Link
            href={PUBLIC_ROUTES.SEARCH}
            onClick={onClose}
            className="px-3 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground text-center"
          >
            පුවත් සොයන්න (Search)
          </Link>
          <Link
            href={ADMIN_ROUTES.LOGIN}
            onClick={onClose}
            className="px-3 py-2 text-sm font-medium rounded-md text-primary hover:bg-accent text-center"
          >
            කර්තෘ පිවිසුම (Staff Login)
          </Link>
        </div>
      </div>
    </div>
  );
};
