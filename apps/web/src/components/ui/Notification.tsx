import React from "react";
import { IconButton } from "./IconButton";

export interface NotificationProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
  message: React.ReactNode;
  onClose?: () => void;
  icon?: React.ReactNode;
}

const variantStyles = {
  info: "border-sky-500/20 bg-sky-50 text-sky-900 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800",
  success:
    "border-emerald-500/20 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800",
  warning:
    "border-amber-500/20 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800",
  error:
    "border-destructive/20 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800",
};

const defaultIcons = {
  info: (
    <svg
      className="h-5 w-5 text-sky-600 dark:text-sky-400"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="2"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
      />
    </svg>
  ),
  success: (
    <svg
      className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="2"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
    </svg>
  ),
  warning: (
    <svg
      className="h-5 w-5 text-amber-600 dark:text-amber-400"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="2"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
      />
    </svg>
  ),
  error: (
    <svg
      className="h-5 w-5 text-rose-600 dark:text-rose-400"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="2"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
    </svg>
  ),
};

export const Notification: React.FC<NotificationProps> = ({
  variant = "info",
  title,
  message,
  onClose,
  icon,
  className = "",
  ...props
}) => {
  const isAlert = variant === "error" || variant === "warning";

  return (
    <div
      role={isAlert ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border p-4 text-sm shadow-xs transition-colors ${variantStyles[variant]} ${className}`}
      {...props}
    >
      <div className="shrink-0 mt-0.5">{icon || defaultIcons[variant]}</div>

      <div className="flex-1 min-w-0">
        {title && <h5 className="font-bold leading-tight mb-0.5">{title}</h5>}
        <div className="text-xs sm:text-sm opacity-90 leading-relaxed">{message}</div>
      </div>

      {onClose && (
        <IconButton
          aria-label="Dismiss notification"
          variant="ghost"
          size="xs"
          onClick={onClose}
          className="shrink-0 -mr-1.5 -mt-1.5 opacity-70 hover:opacity-100"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </IconButton>
      )}
    </div>
  );
};

Notification.displayName = "Notification";
