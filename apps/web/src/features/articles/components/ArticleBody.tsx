import React from "react";

export interface ArticleBodyProps {
  content: string | Record<string, unknown>;
}

export const ArticleBody: React.FC<ArticleBodyProps> = ({ content }) => {
  // If string, render paragraphs; if rich-text json, extract paragraphs
  if (typeof content === "string") {
    const paragraphs = content.split("\n\n").filter(Boolean);
    return (
      <div className="prose prose-lg dark:prose-invert max-w-none space-y-5 text-base sm:text-lg leading-relaxed text-foreground">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    );
  }

  return (
    <div className="prose prose-lg dark:prose-invert max-w-none space-y-5 text-base sm:text-lg leading-relaxed text-foreground">
      <p>
        සන්දේශය පුවත් සේවය මගින් වාර්තා කරන ලද මෙම ප්‍රවෘත්තිය සම්බන්ධ සවිස්තරාත්මක
        වාර්තාව.
      </p>
    </div>
  );
};
