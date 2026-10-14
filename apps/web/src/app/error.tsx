"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application boundary caught error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <span className="text-4xl">⚠️</span>
      <h2 className="mt-4 text-xl sm:text-2xl font-bold text-foreground">
        දෝෂයක් සිදු විය (Something went wrong)
      </h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">
        පද්ධතියේ අනපේක්ෂිත දෝෂයක් සිදුව ඇත. කරුණාකර නැවත උත්සාහ කරන්න.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button onClick={() => reset()} size="sm">
          නැවත උත්සාහ කරන්න (Try Again)
        </Button>
      </div>
    </div>
  );
}
