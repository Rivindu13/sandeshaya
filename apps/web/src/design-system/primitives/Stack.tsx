import React from "react";

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column";
  gap?: 1 | 2 | 3 | 4 | 6 | 8;
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between";
}

export const Stack: React.FC<StackProps> = ({
  children,
  direction = "column",
  gap = 4,
  align = "stretch",
  justify = "start",
  className = "",
  ...props
}) => {
  const dirClass = direction === "row" ? "flex-row" : "flex-col";

  const gapClass = {
    1: "gap-1",
    2: "gap-2",
    3: "gap-3",
    4: "gap-4",
    6: "gap-6",
    8: "gap-8",
  }[gap];

  const alignClass = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  }[align];

  const justifyClass = {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
  }[justify];

  return (
    <div
      className={`flex ${dirClass} ${gapClass} ${alignClass} ${justifyClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
