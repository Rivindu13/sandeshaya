"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui";
import { ArticleStatus } from "../types";
import { transitionArticleState } from "../actions/cmsActions";

export interface ArticleStateActionsProps {
  articleId: string;
  currentStatus: ArticleStatus;
  userRole?: string;
}

export const ArticleStateActions: React.FC<ArticleStateActionsProps> = ({
  articleId,
  currentStatus,
  userRole = "admin",
}) => {
  const [status, setStatus] = useState<ArticleStatus>(currentStatus);
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async (action: "submit" | "approve" | "publish" | "reject") => {
    setIsLoading(true);
    const res = await transitionArticleState({ articleId, action });
    setIsLoading(false);
    if (res.success && res.data) {
      setStatus(res.data.status as ArticleStatus);
    }
  };

  const isAdmin = userRole === "admin";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "draft" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleAction("submit")}
          isLoading={isLoading}
        >
          Submit for Review
        </Button>
      )}

      {status === "pending" && isAdmin && (
        <>
          <Button size="sm" onClick={() => handleAction("approve")} isLoading={isLoading}>
            Approve Article
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleAction("reject")}
            isLoading={isLoading}
          >
            Reject
          </Button>
        </>
      )}

      {status === "approved" && isAdmin && (
        <Button size="sm" onClick={() => handleAction("publish")} isLoading={isLoading}>
          Publish to Public Site
        </Button>
      )}
    </div>
  );
};
