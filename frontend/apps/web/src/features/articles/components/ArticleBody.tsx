import React from "react";

export interface ArticleBodyProps {
  content: string | Record<string, unknown>;
  /** Shown after this many paragraphs (e.g. the in-article sponsor card). */
  inFeed?: React.ReactNode;
  inFeedAfter?: number;
}

const BODY_CLASS =
  "prose prose-lg dark:prose-invert max-w-none space-y-5 text-base sm:text-lg leading-relaxed text-foreground";

export const ArticleBody: React.FC<ArticleBodyProps> = ({ content, inFeed, inFeedAfter = 3 }) => {
  // If string, render paragraphs; if rich-text json, extract paragraphs
  if (typeof content === "string") {
    const paragraphs = content.split("\n\n").filter(Boolean);
    // Short articles get the card after their last paragraph instead.
    const insertAt = Math.min(inFeedAfter, paragraphs.length);
    return (
      <div className={BODY_CLASS}>
        {paragraphs.map((p, idx) => (
          <React.Fragment key={idx}>
            <p>{p}</p>
            {inFeed && idx === insertAt - 1 && <div className="not-prose my-6">{inFeed}</div>}
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className={BODY_CLASS}>
      <p>
        සන්දේශය පුවත් සේවය මගින් වාර්තා කරන ලද මෙම ප්‍රවෘත්තිය සම්බන්ධ සවිස්තරාත්මක
        වාර්තාව.
      </p>
    </div>
  );
};
