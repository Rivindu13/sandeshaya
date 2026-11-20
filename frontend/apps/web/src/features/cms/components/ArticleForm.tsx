"use client";

import React, { useState } from "react";
import { Input, Textarea, Button, Select, Notification } from "@/components/ui";
import { CATEGORIES } from "@/constants/categories";
import { BylineFields } from "./BylineFields";
import { ArticleEditor } from "./ArticleEditor";
import { ArticlePhotoField } from "./ArticlePhotoField";
import { saveArticleDraft } from "../actions/cmsActions";
import { ArticleBodyPhoto, ArticleDraft } from "../types";

export interface ArticleFormProps {
  initialData?: Partial<ArticleDraft>;
}

export const ArticleForm: React.FC<ArticleFormProps> = ({ initialData }) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId || CATEGORIES[0].slug
  );
  const [content, setContent] = useState(initialData?.content || "");
  const [photographerName, setPhotographerName] = useState(
    initialData?.photographerName || ""
  );
  const [photographerCredit, setPhotographerCredit] = useState(
    initialData?.photographerCredit || ""
  );
  const [bodyPhoto, setBodyPhoto] = useState<ArticleBodyPhoto | null>(
    initialData?.bodyPhoto ?? null
  );
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [isLeadStory, setIsLeadStory] = useState(initialData?.isLeadStory || false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!initialData?.slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-")
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    const res = await saveArticleDraft({
      id: initialData?.id,
      title,
      slug,
      summary,
      categoryId,
      content,
      photographerName,
      photographerCredit,
      bodyPhoto,
      isLeadStory,
    });

    setIsSaving(false);
    if (res.success) {
      setStatusMessage({
        type: "success",
        text: "Article draft saved successfully.",
      });
    } else {
      setStatusMessage({
        type: "error",
        text: res.error || "Failed to save article.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {statusMessage && (
        <Notification
          variant={statusMessage.type}
          message={statusMessage.text}
          onClose={() => setStatusMessage(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Input
            label="Article Title (ප්‍රධාන සිරස්තලය)"
            placeholder="Enter article title..."
            value={title}
            onChange={handleTitleChange}
            required
          />

          <Input
            label="URL Slug (Canonical Link Identifier)"
            placeholder="article-url-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />

          <Textarea
            label="Summary / Lead Paragraph (සාරාංශය)"
            placeholder="Enter a brief summary for home cards and SEO..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            required
          />

          <ArticleEditor initialContent={content} onChange={setContent} />

          <ArticlePhotoField
            value={bodyPhoto}
            onChange={setBodyPhoto}
            onUploadingChange={setIsPhotoUploading}
          />

          <BylineFields
            photographerName={photographerName}
            photographerCredit={photographerCredit}
            onPhotographerNameChange={setPhotographerName}
            onPhotographerCreditChange={setPhotographerCredit}
          />
        </div>

        {/* Sidebar settings */}
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Publishing Controls
            </h4>

            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={CATEGORIES.map((cat) => ({
                value: cat.slug,
                label: `${cat.nameSinhala} (${cat.name})`,
              }))}
            />

            <label className="flex items-center gap-2 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={isLeadStory}
                onChange={(e) => setIsLeadStory(e.target.checked)}
                className="rounded border-input text-primary focus:ring-primary"
              />
              <span className="text-sm font-semibold text-foreground">
                Mark as Lead Story (ප්‍රධාන පුවත)
              </span>
            </label>

            <div className="pt-4 border-t border-border flex flex-col gap-2">
              <Button type="submit" isLoading={isSaving} disabled={isPhotoUploading}>
                Save Draft
              </Button>
              {isPhotoUploading && (
                <p className="text-xs text-muted-foreground">
                  Waiting for the photo to finish uploading…
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
