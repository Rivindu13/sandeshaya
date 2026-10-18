import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface CategoryBadgeProps {
  slug: string;
  name: string;
  nameSinhala?: string;
  variant?: "subtle" | "solid";
  className?: string;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  politics: {
    bg: "bg-red-50 dark:bg-red-950/60",
    text: "text-red-700 dark:text-red-300",
    border: "border-red-200/80 dark:border-red-900/60",
  },
  economy: {
    bg: "bg-blue-50 dark:bg-blue-950/60",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-200/80 dark:border-blue-900/60",
  },
  sports: {
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200/80 dark:border-emerald-900/60",
  },
  technology: {
    bg: "bg-cyan-50 dark:bg-cyan-950/60",
    text: "text-cyan-700 dark:text-cyan-300",
    border: "border-cyan-200/80 dark:border-cyan-900/60",
  },
  world: {
    bg: "bg-slate-100 dark:bg-slate-800/60",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-200/80 dark:border-slate-700",
  },
  entertainment: {
    bg: "bg-amber-50 dark:bg-amber-950/60",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200/80 dark:border-amber-900/60",
  },
  editorial: {
    bg: "bg-pink-50 dark:bg-pink-950/60",
    text: "text-pink-800 dark:text-pink-300",
    border: "border-pink-200/80 dark:border-pink-900/60",
  },
};

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  slug,
  name,
  nameSinhala,
  variant = "subtle",
  className = "",
}) => {
  const normalizedSlug = slug.toLowerCase();
  const theme = CATEGORY_STYLES[normalizedSlug] || {
    bg: "bg-primary/10",
    text: "text-primary",
    border: "border-primary/20",
  };

  const styleClass =
    variant === "solid"
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : `${theme.bg} ${theme.text} ${theme.border} border hover:opacity-90`;

  return (
    <Link
      href={PUBLIC_ROUTES.CATEGORY(slug)}
      className={`inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] font-bold tracking-wider uppercase transition-colors shrink-0 ${styleClass} ${className}`}
    >
      {nameSinhala || name}
    </Link>
  );
};
