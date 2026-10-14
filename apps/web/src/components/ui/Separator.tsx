import React from "react";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className = "", orientation = "horizontal", decorative = true, ...props }, ref) => {
    const isHorizontal = orientation === "horizontal";

    return (
      <div
        ref={ref}
        role={decorative ? "none" : "separator"}
        aria-orientation={decorative ? undefined : orientation}
        aria-hidden={decorative ? true : undefined}
        className={`shrink-0 bg-border ${
          isHorizontal ? "h-px w-full my-4" : "h-full w-px mx-2"
        } ${className}`}
        {...props}
      />
    );
  }
);

Separator.displayName = "Separator";
