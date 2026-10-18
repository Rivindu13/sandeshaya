import React from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = "" }) => {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`py-2 text-xs sm:text-sm ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1 || item.active;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              {index > 0 && (
                <svg
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                  />
                </svg>
              )}

              {isLast || !item.href ? (
                <span
                  aria-current="page"
                  className="font-semibold text-foreground truncate max-w-[180px] sm:max-w-md"
                  title={item.label}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-primary transition-colors font-medium hover:underline underline-offset-2"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
