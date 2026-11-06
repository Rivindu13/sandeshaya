import React from "react";
import Link from "next/link";
import { ADMIN_ROUTES } from "@/constants/routes";
import { ArticleForm } from "../components/ArticleForm";
import { ArticleStateActions } from "../components/ArticleStateActions";
import { ArticleStatusBadge } from "../components/ArticleStatusBadge";
import { ArticleStatus } from "../types";

export interface ArticleEditorViewProps {
  id?: string;
}

export const ArticleEditorView: React.FC<ArticleEditorViewProps> = ({ id }) => {
  const isNew = !id || id === "new";
  const currentStatus: ArticleStatus = isNew ? "draft" : "published";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Link
            href={ADMIN_ROUTES.ARTICLES}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            ← Back to Articles
          </Link>
          <span className="text-muted-foreground">•</span>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {isNew ? "Create New Article" : "Edit Article"}
          </h2>
          <ArticleStatusBadge status={currentStatus} />
        </div>

        {!isNew && (
          <ArticleStateActions
            articleId={id}
            currentStatus={currentStatus}
            userRole="admin"
          />
        )}
      </div>

      <ArticleForm
        initialData={
          isNew
            ? undefined
            : {
                id,
                title: "ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි",
                slug: "parliament-passes-digital-media-act",
                summary:
                  "ශ්‍රී ලංකාවේ ඩිජිටල් මාධ්‍ය ආචාරධර්ම සහ තොරතුරු තාක්ෂණික ආරක්ෂාව පිළිබඳ නව නීති රාමුව බහුතර ඡන්දයෙන් අද දින පාර්ලිමේන්තුවේදී සම්මත විය.",
                content:
                  "මෙම පනත් කෙටුම්පත සම්බන්ධයෙන් පක්ෂ විපක්ෂ මන්ත්‍රීවරුන් අතර පැය ගණනාවක උණුසුම් විවාදයක් පැවැති අතර, රටේ තොරතුරු සන්නිවේදන ආරක්ෂාව සහ මාධ්‍යවේදීන්ගේ නිදහස සුරැකීම පිළිබඳව විශේෂ අවධානයක් යොමු විය.",
                categoryId: "politics",
                status: "published",
                isLeadStory: true,
              }
        }
      />
    </div>
  );
};
