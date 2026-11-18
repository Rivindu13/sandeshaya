import React from "react";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "narrow" | "default" | "wide" | "full";
  as?: React.ElementType;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  size = "default",
  as: Component = "div",
  className = "",
  ...props
}) => {
  const sizeClass = {
    narrow: "max-w-4xl",
    // Default page width: 2cm left/right margins on tablets and desktop (md and up)
    default: "max-w-none md:px-[2cm]",
    wide: "max-w-(--breakpoint-2xl)",
    full: "w-full",
  }[size];

  const desktopPadding = size === "default" ? "" : "lg:px-8";

  return (
    <Component
      className={`mx-auto w-full px-4 sm:px-6 ${desktopPadding} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};
