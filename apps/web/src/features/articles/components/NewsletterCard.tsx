"use client";
import React from "react";

export const NewsletterCard: React.FC = () => {
  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-3 border-b-2 border-primary">
        <span className="text-primary text-xl" aria-hidden="true">
          📬
        </span>
        <h3 className="font-extrabold text-base tracking-tight text-foreground">
          දෛනික පුවත් සාරාංශය
        </h3>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        සෑම දිනකම උදෑසන වැදගත්ම ජාතික සහ ආර්ථික පුවත් කෙලින්ම ඔබේ විද්‍යුත් තැපෑලට ලබා
        ගන්න.
      </p>
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mt-4 flex flex-col gap-2"
        aria-label="Newsletter Subscription Form"
      >
        <input
          type="email"
          placeholder="ඔබේ විද්‍යුත් ලිපිනය (Email)..."
          className="h-10 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          required
        />
        <button
          type="submit"
          className="h-10 px-4 rounded-md bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer"
        >
          ලියාපදිංචි වන්න (Subscribe)
        </button>
      </form>
      <span className="block text-[10px] text-muted-foreground/80 mt-2 text-center">
        🔒 නොමිලේ ලියාපදිංචිය · අයාචිත තැපැල් නැත
      </span>
    </div>
  );
};
