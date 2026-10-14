import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface CategoryBadgeProps {
  slug: string;
  name: string;
  nameSinhala?: string;
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  slug,
  name,
  nameSinhala,
  className = "",
}) => {
  return (
    <Link
      href={PUBLIC_ROUTES.CATEGORY(slug)}
      className={`inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 transition-colors ${className}`}
    >
      {nameSinhala || name}
    </Link>
  );
};
