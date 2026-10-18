import React from "react";
import { searchArticles } from "../queries/articleQueries";
import { ArticleCard } from "../components/ArticleCard";
import { EmptyState } from "@/components/ui";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

export interface SearchViewProps {
  query?: string;
}

export const SearchView: React.FC<SearchViewProps> = async ({ query = "" }) => {
  const articles = query ? await searchArticles(query) : [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Breadcrumbs
        items={[
          { label: "මුල් පිටුව", href: "/" },
          { label: "පුවත් සොයන්න", active: true },
        ]}
      />
      <div className="border-b border-border pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          පුවත් සොයන්න (Search Sandeshaya)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          පුවත්, ලිපි සහ සංස්කාරක වාර්තා අතර සොයන්න.
        </p>

        <form method="GET" action="/search" className="mt-4 flex gap-2">
          <input
            name="q"
            defaultValue={query}
            placeholder="සෙවුම් වචන ඇතුළත් කරන්න..."
            className="flex-1 h-11 rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            className="h-11 px-6 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
          >
            සොයන්න
          </button>
        </form>
      </div>

      {query && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground">
            &ldquo;{query}&rdquo; සඳහා ප්‍රතිඵල ({articles.length})
          </h2>

          {articles.length === 0 ? (
            <EmptyState
              title="ප්‍රතිඵල හමු නොවීය (No Results Found)"
              description={`"${query}" සඳහා කිසිදු ලිපියක් හමු නොවීය. කරුණාකර වෙනත් වචනයක් යොදා නැවත සොයන්න.`}
            />
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
