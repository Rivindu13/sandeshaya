import React from "react";
import Link from "next/link";
import { ADMIN_ROUTES } from "@/constants/routes";
import { requireAuth } from "@/lib/auth";
import { getCmsDashboardStats, getCmsArticles } from "../queries/cmsQueries";
import { ArticleStatusBadge } from "../components/ArticleStatusBadge";

/** Newsroom overview. The Admin sees everything; an Editor sees their own work. */
export const DashboardView: React.FC = async () => {
  const { token } = await requireAuth();
  const [stats, recentArticles] = await Promise.all([
    getCmsDashboardStats(token),
    getCmsArticles(token, { limit: 8 }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Newsroom Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor article workflow, review pending submissions, and manage editorial
            status.
          </p>
        </div>
        <Link
          href={ADMIN_ROUTES.ARTICLE_NEW}
          className="inline-flex items-center px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs"
        >
          + New Article
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Total Articles
          </span>
          <div className="text-3xl font-black text-foreground mt-1">
            {stats.totalArticles}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Published
          </span>
          <div className="text-3xl font-black text-primary mt-1">
            {stats.publishedCount}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase">
            Pending Review
          </span>
          <div className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {stats.pendingReviewCount}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Drafts
          </span>
          <div className="text-3xl font-black text-muted-foreground mt-1">
            {stats.draftsCount}
          </div>
        </div>
      </div>

      {/* Recent submissions table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">
            Recent Editorial Workflow Items
          </h3>
          <Link
            href={ADMIN_ROUTES.ARTICLES}
            className="text-xs text-primary hover:underline font-semibold"
          >
            View all articles →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Headline</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentArticles.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-xs text-muted-foreground"
                  >
                    No recent editorial workflow items found.
                  </td>
                </tr>
              ) : (
                recentArticles.map((article) => (
                  <tr key={article.id} className="hover:bg-secondary/50">
                    <td className="px-4 py-3 font-medium text-foreground max-w-xs truncate">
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
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={ADMIN_ROUTES.ARTICLE_EDIT(article.id)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Edit / Review
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
