"use client";

import React, { useState } from "react";
import { Input, Textarea, Button } from "@/components/ui";
import { submitComment } from "../actions/engagementActions";

export interface CommentFormProps {
  articleSlug: string;
}

export const CommentForm: React.FC<CommentFormProps> = ({ articleSlug }) => {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [content, setContent] = useState("");
  // Hidden trap field: people never see or fill it; spam bots do.
  const [website, setWebsite] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    const res = await submitComment({
      articleSlug,
      authorName,
      authorEmail,
      content,
      website: website || undefined,
    });

    setIsLoading(false);

    if (res.success && res.data) {
      setSuccessMessage(res.data.message);
      setContent("");
    } else {
      const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
      setErrorMessage(fieldError || res.error || "අදහස යොමු කිරීම අසාර්ථක විය.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative space-y-4 rounded-xl border border-border bg-card p-6 shadow-xs"
    >
      <h4 className="text-base font-bold text-foreground">
        ඔබගේ අදහස පළ කරන්න (Leave a Comment)
      </h4>
      <p className="text-xs text-muted-foreground">
        සියලු අදහස් ප්‍රකාශ කිරීම් අපගේ සංස්කාරක මණ්ඩලයේ ආචාරධර්ම පද්ධතියට යටත් වේ.
      </p>

      {successMessage && (
        <div role="status" className="p-3 rounded-md bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-semibold">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="p-3 rounded-md bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id="comment-name"
          label="ඔබගේ නම (Your Name)"
          placeholder="කසුන් පෙරේරා"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          maxLength={80}
          autoComplete="name"
          required
        />
        <Input
          id="comment-email"
          type="email"
          autoComplete="email"
          label="විද්‍යුත් තැපෑල (Email - රහසිගතව තබා ගැනේ)"
          placeholder="name@example.com"
          value={authorEmail}
          onChange={(e) => setAuthorEmail(e.target.value)}
          required
        />
      </div>

      <Textarea
        id="comment-content"
        label="අදහස (Comment)"
        placeholder="මෙම පුවත පිළිබඳ ඔබේ සාධනීය අදහස මෙහි සටහන් කරන්න..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        maxLength={2000}
        required
      />

      {/* Spam trap, hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="comment-website">Website</label>
        <input
          id="comment-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <p className="text-[11px] text-muted-foreground">
        ඔබගේ විද්‍යුත් ලිපිනය ප්‍රසිද්ධ නොකෙරේ. අදහස් සංස්කාරක අනුමැතියෙන් පසුව පමණක් පළ වේ.
        (Your email is never shown. Comments appear after an editor approves them.)
      </p>

      <Button type="submit" isLoading={isLoading} size="sm">
        අදහස යොමු කරන්න
      </Button>
    </form>
  );
};
