import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface TopicTagsProps {
  tags?: string[];
}

export const TopicTags: React.FC<TopicTagsProps> = ({
  tags = ["ශ්‍රී ලංකා", "පුවත්", "විශේෂාංග", "දේශපාලන"],
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-border">
      <span className="text-xs font-semibold text-muted-foreground">මාතෘකා (Tags):</span>
      {tags.map((tag) => (
        <Link
          key={tag}
          href={`${PUBLIC_ROUTES.SEARCH}?q=${encodeURIComponent(tag)}`}
          className="px-2.5 py-1 rounded-sm bg-secondary hover:bg-muted text-xs font-medium text-foreground transition-colors"
        >
          #{tag}
        </Link>
      ))}
    </div>
  );
};
