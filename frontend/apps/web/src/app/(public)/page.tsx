import { Suspense } from "react";
import { HomepageView } from "@/features/articles/views/HomepageView";
import { buildMetadata } from "@/lib/metadata";
import { Skeleton } from "@/components/ui";

export const metadata = buildMetadata({
  title: "මුල් පිටුව | සන්දේශය (Sandeshaya) Digital News",
  description:
    "ශ්‍රී ලංකාවේ ප්‍රමුඛතම ඩිජිටල් පුවත් සේවය — උණුසුම් පුවත්, දේශපාලන, ආර්ථික, ක්‍රීඩා සහ කාලීන විග්‍රහයන්.",
  canonicalPath: "/",
});

export default function HomePage() {
  // The news is fetched per request, so the page streams in behind a skeleton.
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-[440px] w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <HomepageView />
    </Suspense>
  );
}
