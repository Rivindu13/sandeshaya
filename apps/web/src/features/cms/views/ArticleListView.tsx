import React from "react";
import Link from "next/link";
import { ADMIN_ROUTES } from "@/constants/routes";
import { getCmsArticles } from "../queries/cmsQueries";
import { ArticleStatusBadge } from "../components/ArticleStatusBadge";
import { EmptyState } from "@/components/ui";

export const ArticleListView: React.FC = async () => {
  const articles = await getCmsArticles();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Articles</h2>
          <p className="text-sm text-muted-foreground">
            Manage all drafts, review queues, and published stories.
          </p>
        </div>
        <Link
          href={ADMIN_ROUTES.ARTICLE_NEW}
          className="inline-flex items-center px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs"
        >
          + Create New Article
        </Link>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          title="ලිපි කිසිවක් හමු නොවීය (No Articles Found)"
          description="තවමත් කිසිදු ලිපියක් සකස් කර නොමැත. නව ලිපියක් සාදා ප්‍රකාශනය ආරම්භ කරන්න."
          action={
            <Link
              href={ADMIN_ROUTES.ARTICLE_NEW}
              className="inline-flex items-center px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs"
            >
              + Create New Article
            </Link>
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-secondary/50">
                    <td className="px-4 py-3 font-semibold text-foreground max-w-sm truncate">
                      {article.title}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {article.categoryName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {article.authorName}
                    </td>
                    <td className="px-4 py-3">
                      <ArticleStatusBadge status={article.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("en-GB", {
                        timeZone: "Asia/Colombo",
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(article.updatedAt))}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={ADMIN_ROUTES.ARTICLE_EDIT(article.id)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
