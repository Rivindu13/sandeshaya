import React from "react";
import { requireAuth } from "@/lib/auth";
import { getCmsArticles } from "../queries/cmsQueries";
import { ArticleListClient } from "../components/ArticleListClient";

/** The Admin sees every article; an Editor sees their own. */
export const ArticleListView: React.FC = async () => {
  const session = await requireAuth();
  const articles = await getCmsArticles(session.token, { limit: 500 });

  return <ArticleListClient initialArticles={articles} />;
};
