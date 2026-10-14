import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchView } from "@/features/articles/views/SearchView";
import { buildMetadata } from "@/lib/metadata";
import { Skeleton } from "@/components/ui";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export const metadata: Metadata = buildMetadata({
  title: "පුවත් සොයන්න (Search)",
  description: "සන්දේශය පුවත් සහ ලිපි ලේඛනාගාරය අතර සොයන්න.",
  canonicalPath: "/search",
});

async function SearchContent({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  return <SearchView query={q} />;
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <SearchContent {...props} />
    </Suspense>
  );
}
