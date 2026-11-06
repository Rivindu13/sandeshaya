import React from "react";
import Link from "next/link";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  actionHref?: string;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionText,
  actionHref,
  className = "",
}) => {
  return (
    <div
      className={`flex items-end justify-between pb-2 mb-6 border-b-2 border-primary ${className}`}
    >
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-foreground">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>

      {actionText && actionHref && (
        <Link
          href={actionHref}
          className="text-xs font-semibold text-primary hover:underline transition-colors shrink-0"
        >
          {actionText} →
        </Link>
      )}
    </div>
  );
};
