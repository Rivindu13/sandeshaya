import React from "react";

export interface EditorialLayoutGridProps {
  main: React.ReactNode;
  rail?: React.ReactNode;
  className?: string;
}

/**
 * EditorialLayoutGrid: Standard 12-column newspaper layout.
 * Allocates 8 columns for primary narrative / article feeds and 4 columns for side rail.
 */
export const EditorialLayoutGrid: React.FC<EditorialLayoutGridProps> = ({
  main,
  rail,
  className = "",
}) => {
  return (
    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${className}`}>
      <div className={rail ? "lg:col-span-8" : "lg:col-span-12"}>{main}</div>
      {rail && <aside className="lg:col-span-4 space-y-6">{rail}</aside>}
    </div>
  );
};
