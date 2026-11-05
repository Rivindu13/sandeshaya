import React from "react";
import { Badge } from "@/components/ui";
import { ArticleStatus } from "../types";

export interface ArticleStatusBadgeProps {
  status: ArticleStatus;
}

export const ArticleStatusBadge: React.FC<ArticleStatusBadgeProps> = ({ status }) => {
  const config = {
    draft: { label: "Draft", variant: "default" as const },
    pending: { label: "Pending Review", variant: "warning" as const },
    approved: { label: "Approved", variant: "success" as const },
    published: { label: "Published", variant: "brand" as const },
    rejected: { label: "Rejected", variant: "danger" as const },
  }[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
};
