"use client";

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useId,
} from "react";

interface DropdownContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  menuId: string;
}

const DropdownContext = createContext<DropdownContextType | null>(null);

function useDropdownContext() {
  const ctx = useContext(DropdownContext);
  if (!ctx) {
    throw new Error("DropdownMenu sub-components must be wrapped within <DropdownMenu>");
  }
  return ctx;
}

export interface DropdownMenuProps {
  children: React.ReactNode;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen, menuId }}>
      <div ref={containerRef} className="relative inline-block text-left">
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

export interface DropdownMenuTriggerProps {
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  asChild?: boolean;
}

export const DropdownMenuTrigger: React.FC<DropdownMenuTriggerProps> = ({ children }) => {
  const { isOpen, setIsOpen, menuId } = useDropdownContext();
  const child = React.Children.only(children);
  const childProps = child.props || {};

  return React.cloneElement(child, {
    "aria-haspopup": "menu",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? menuId : undefined,
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onClick?.(e);
      setIsOpen((prev) => !prev);
    },
  } as React.HTMLAttributes<HTMLElement>);
};

export interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "left" | "right";
  width?: "sm" | "md" | "lg" | "auto";
}

const widthMap = {
  sm: "w-36",
  md: "w-48",
  lg: "w-64",
  auto: "min-w-[10rem]",
};

export const DropdownMenuContent: React.FC<DropdownMenuContentProps> = ({
  align = "right",
  width = "md",
  className = "",
  children,
  ...props
}) => {
  const { isOpen, menuId } = useDropdownContext();

  if (!isOpen) return null;

  const alignStyles = align === "right" ? "right-0" : "left-0";

  return (
    <div
      id={menuId}
      role="menu"
      tabIndex={-1}
      className={`absolute ${alignStyles} mt-2 ${widthMap[width]} origin-top-right rounded-md border border-border bg-card p-1 shadow-lg ring-1 ring-black/5 focus:outline-none z-50 animate-in fade-in zoom-in-95 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "danger";
  icon?: React.ReactNode;
}

export const DropdownMenuItem: React.FC<DropdownMenuItemProps> = ({
  variant = "default",
  icon,
  children,
  className = "",
  onClick,
  disabled,
  ...props
}) => {
  const { setIsOpen } = useDropdownContext();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    onClick?.(e);
    setIsOpen(false);
  };

  const variantStyles =
    variant === "danger"
      ? "text-destructive hover:bg-destructive/10 focus:bg-destructive/10"
      : "text-foreground hover:bg-secondary focus:bg-secondary";

  return (
    <button
      role="menuitem"
      disabled={disabled}
      onClick={handleClick}
      className={`flex w-full items-center gap-2 rounded px-3 py-2 text-xs font-medium transition-colors text-left cursor-pointer disabled:pointer-events-none disabled:opacity-50 ${variantStyles} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="flex-1">{children}</span>
    </button>
  );
};

export type DropdownMenuLabelProps = React.HTMLAttributes<HTMLDivElement>;

export const DropdownMenuLabel: React.FC<DropdownMenuLabelProps> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <div
      className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const DropdownMenuSeparator: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  ...props
}) => {
  return (
    <div
      role="separator"
      className={`-mx-1 my-1 h-px bg-border ${className}`}
      {...props}
    />
  );
};
