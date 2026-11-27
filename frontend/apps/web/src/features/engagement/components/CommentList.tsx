import React from "react";
import { Comment } from "../types";
import { Avatar, EmptyState } from "@/components/ui";

export interface CommentListProps {
  comments: Comment[];
}

export const CommentList: React.FC<CommentListProps> = ({ comments }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <h3 className="text-base font-bold text-foreground">
          පාඨක අදහස් ({comments.length})
        </h3>
      </div>

      {comments.length === 0 ? (
        <EmptyState
          title="අදහස් නොමැත (No Comments Yet)"
          description="මෙම පුවත සඳහා තවමත් අදහස් පළ වී නොමැත. ඔබේ අදහස පළමුව පළ කරන්න."
          className="py-6"
        />
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-lg border border-border bg-card p-4 text-sm"
            >
              <div className="flex items-center justify-between mb-2 text-xs">
                <div className="flex items-center gap-2">
                  <Avatar name={comment.authorName} alt={comment.authorName} size="xs" />
                  <span className="font-bold text-foreground">{comment.authorName}</span>
                </div>
                <span className="text-muted-foreground">
                  {new Intl.DateTimeFormat("en-GB", {
                    timeZone: "Asia/Colombo",
                    month: "short",
                    day: "numeric",
                  }).format(new Date(comment.createdAt))}
                </span>
              </div>
              {/* Shown as plain text (never HTML), keeping the writer's line breaks. */}
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
