"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CmsArticleListItem } from "../queries/cmsQueries";
import { ArticleStatus } from "../types";
import { ADMIN_ROUTES } from "@/constants/routes";
import { ArticleStatusBadge } from "./ArticleStatusBadge";
import { EmptyState } from "@/components/ui";

export interface ArticleListClientProps {
  initialArticles: CmsArticleListItem[];
}

export const ArticleListClient: React.FC<ArticleListClientProps> = ({
  initialArticles,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<"all" | ArticleStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = initialArticles.filter((article) => {
    const matchesStatus = selectedStatus === "all" || article.status === selectedStatus;
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const countOf = (status: ArticleStatus) =>
    initialArticles.filter((a) => a.status === status).length;
  const counts = {
    all: initialArticles.length,
    published: countOf("published"),
    pending: countOf("pending"),
    approved: countOf("approved"),
    draft: countOf("draft"),
    rejected: countOf("rejected"),
    archived: countOf("archived"),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Newsroom Articles
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage all drafts, editorial review queues, and published stories.
          </p>
        </div>
        <Link
          href={ADMIN_ROUTES.ARTICLE_NEW}
          className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs shrink-0"
        >
          + Create New Article
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter article status"
        >
          {[
            { id: "all", label: "All Stories", count: counts.all },
            { id: "published", label: "Published", count: counts.published },
            { id: "pending", label: "Pending Review", count: counts.pending },
            { id: "approved", label: "Approved", count: counts.approved },
            { id: "draft", label: "Drafts", count: counts.draft },
            { id: "rejected", label: "Sent Back", count: counts.rejected },
            { id: "archived", label: "Archived", count: counts.archived },
          ]
            // Keep the main tabs; show the others only when they have articles.
            .filter((tab) => tab.count > 0 || ["all", "published", "pending", "draft"].includes(tab.id))
            .map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={selectedStatus === tab.id}
              onClick={() => setSelectedStatus(tab.id as "all" | ArticleStatus)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedStatus === tab.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedStatus === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="w-full sm:w-72">
          <input
            type="search"
            placeholder="Search by title, author, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* Articles Table */}
      {filteredArticles.length === 0 ? (
        <EmptyState
          title="ලිපි කිසිවක් හමු නොවීය (No Articles Found)"
          description={
            searchQuery || selectedStatus !== "all"
              ? "තෝරාගත් සෙවුම් නිර්ණායක යටතේ කිසිදු ලිපියක් හමු නොවීය."
              : "තවමත් කිසිදු ලිපියක් සකස් කර නොමැත. නව ලිපියක් සාදා ප්‍රකාශනය ආරම්භ කරන්න."
          }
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
        <div className="rounded-lg border border-border bg-card overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Headline</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Updated (Asia/Colombo)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredArticles.map((article) => (
                  <tr
                    key={article.id}
                    className="hover:bg-secondary/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-foreground max-w-sm">
                      <Link
                        href={ADMIN_ROUTES.ARTICLE_EDIT(article.id)}
                        className="transition-colors block truncate"
                      >
                        {article.title}
                      </Link>
                      <span className="text-[11px] font-mono text-muted-foreground block truncate">
                        /article/{article.slug}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {article.categoryName}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {article.authorName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <ArticleStatusBadge status={article.status} />
                      {article.isLeadStory && (
                        <span className="ml-2 text-[10px] font-bold uppercase text-primary" title="Homepage lead story">
                          ★ Lead
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Intl.DateTimeFormat("en-GB", {
                        timeZone: "Asia/Colombo",
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(article.updatedAt))}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={ADMIN_ROUTES.ARTICLE_EDIT(article.id)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Edit / Review →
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
