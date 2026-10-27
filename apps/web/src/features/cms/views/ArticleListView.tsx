import React from "react";
import { getCmsArticles } from "../queries/cmsQueries";
import { ArticleListClient } from "../components/ArticleListClient";

export const ArticleListView: React.FC = async () => {
  const articles = await getCmsArticles();

  return <ArticleListClient initialArticles={articles} />;
};
