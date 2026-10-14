"use client";

import React, { useState } from "react";
import { Textarea } from "@/components/ui";

export interface ArticleEditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
}

export const ArticleEditor: React.FC<ArticleEditorProps> = ({
  initialContent = "",
  onChange,
}) => {
  const [content, setContent] = useState(initialContent);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    onChange?.(e.target.value);
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-border text-xs text-muted-foreground">
        <span className="font-semibold uppercase tracking-wider">
          Article Body (Rich Content)
        </span>
        <span>Sinhala Unicode / English Supported</span>
      </div>
      <Textarea
        value={content}
        onChange={handleChange}
        placeholder="මෙහි ප්‍රවෘත්තියේ සම්පූර්ණ විස්තරය සටහන් කරන්න..."
        rows={12}
        className="font-sans text-base leading-relaxed"
      />
    </div>
  );
};
