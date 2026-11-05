import React from "react";
import { LoadingSpinner } from "./LoadingSpinner";

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label"
> {
  /** Accessible label is required for icon-only buttons */
  "aria-label": string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  shape?: "circle" | "rounded";
  isLoading?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      children,
      className = "",
      variant = "ghost",
      size = "md",
      shape = "rounded",
      isLoading = false,
      disabled,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0";

    const variantStyles = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      outline: "border border-border bg-background hover:bg-secondary text-foreground",
      ghost: "text-foreground hover:bg-secondary hover:text-foreground",
      danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    }[variant];

    const sizeStyles = {
      xs: "h-7 w-7 text-xs",
      sm: "h-8 w-8 text-sm",
      md: "h-10 w-10 text-base",
      lg: "h-12 w-12 text-lg",
    }[size];

    const shapeStyles = {
      circle: "rounded-full",
      rounded: "rounded-md",
    }[shape];

    const spinnerSizeMap = {
      xs: "xs" as const,
      sm: "xs" as const,
      md: "sm" as const,
      lg: "md" as const,
    };

    return (
      <button
        ref={ref}
        aria-label={ariaLabel}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variantStyles} ${sizeStyles} ${shapeStyles} ${className}`}
        {...props}
      >
        {isLoading ? (
          <LoadingSpinner
            size={spinnerSizeMap[size]}
            color={variant === "primary" || variant === "danger" ? "white" : "current"}
            label={`${ariaLabel} - loading`}
          />
        ) : (
          children
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
