import React from "react";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { ROLES } from "@/constants/roles";
import { getCmsArticle } from "../queries/cmsQueries";
import { ArticleWorkspace } from "../components/ArticleWorkspace";

export interface ArticleEditorViewProps {
  id?: string;
}

/** Loads the article (and what this account may do with it) from the backend. */
export const ArticleEditorView: React.FC<ArticleEditorViewProps> = async ({ id }) => {
  const session = await requireAuth();
  const isNew = !id || id === "new";

  const article = isNew ? null : await getCmsArticle(session.token, id);
  if (!isNew && !article) notFound();

  return (
    <ArticleWorkspace article={article} canSetLeadStory={session.user.role === ROLES.ADMIN} />
  );
};
