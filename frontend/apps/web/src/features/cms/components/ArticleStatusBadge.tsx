import React from "react";
import { Badge } from "@/components/ui";
import { ArticleStatus } from "../types";

export interface ArticleStatusBadgeProps {
  status: ArticleStatus;
}

const CONFIG: Record<
  ArticleStatus,
  { label: string; variant: "default" | "warning" | "success" | "brand" | "danger" | "outline" }
> = {
  draft: { label: "Draft", variant: "default" },
  pending: { label: "Pending Review", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  published: { label: "Published", variant: "brand" },
  rejected: { label: "Rejected", variant: "danger" },
  archived: { label: "Archived", variant: "outline" },
};

export const ArticleStatusBadge: React.FC<ArticleStatusBadgeProps> = ({ status }) => {
  const config = CONFIG[status] ?? CONFIG.draft;
  return <Badge variant={config.variant}>{config.label}</Badge>;
};
