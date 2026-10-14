"use client";

import React, { useState } from "react";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt: string;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "rounded";
  status?: "online" | "offline" | "busy" | "away";
}

const sizeMap = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const statusSizeMap = {
  xs: "h-1.5 w-1.5 ring-1",
  sm: "h-2 w-2 ring-1",
  md: "h-2.5 w-2.5 ring-2",
  lg: "h-3 w-3 ring-2",
  xl: "h-3.5 w-3.5 ring-2",
};

const statusColorMap = {
  online: "bg-emerald-500",
  offline: "bg-neutral-400",
  busy: "bg-rose-500",
  away: "bg-amber-500",
};

const shapeMap = {
  circle: "rounded-full",
  rounded: "rounded-md",
};

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  size = "md",
  shape = "circle",
  status,
  className = "",
  ...props
}) => {
  const [imageError, setImageError] = useState(false);
  const initials = getInitials(name || alt);
  const showImage = Boolean(src) && !imageError;

  return (
    <div
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden bg-secondary text-secondary-foreground font-semibold ${shapeMap[shape]} ${sizeMap[size]} ${className}`}
      {...props}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src!}
          alt={alt}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span aria-hidden="true" className="font-semibold tracking-wider">
          {initials}
        </span>
      ) : (
        <svg
          className="h-1/2 w-1/2 text-muted-foreground"
          fill="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )}

      {status && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-background ${statusColorMap[status]} ${statusSizeMap[size]}`}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
};

Avatar.displayName = "Avatar";
