"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input, Textarea, Button, Select, Notification } from "@/components/ui";
import { CATEGORIES } from "@/constants/categories";
import { ADMIN_ROUTES } from "@/constants/routes";
import { BylineFields } from "./BylineFields";
import { ArticleEditor } from "./ArticleEditor";
import { ArticlePhotoField } from "./ArticlePhotoField";
import { saveArticleDraft } from "../actions/cmsActions";
import { ArticleBodyPhoto, ArticleDraft } from "../types";

export interface ArticleFormProps {
  initialData?: Partial<ArticleDraft>;
  /** False when this account may only read the article (e.g. it's under review). */
  canEdit?: boolean;
  /** False once the article has been published: its link must not change. */
  canChangeSlug?: boolean;
  /** Only the Admin chooses the lead story. */
  canSetLeadStory?: boolean;
  /** Tells the page whether there are unsaved changes. */
  onDirtyChange?: (dirty: boolean) => void;
  /** Called after changes are saved. The page shows the confirmation, since
   * this form is re-created with the saved values (which would clear its own). */
  onSaved?: () => void;
}

/** English titles give a readable slug; Sinhala-only titles leave it empty
 * and the backend picks a short random one. */
function slugFromTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const ArticleForm: React.FC<ArticleFormProps> = ({
  initialData,
  canEdit = true,
  canChangeSlug = true,
  canSetLeadStory = false,
  onDirtyChange,
  onSaved,
}) => {
  const router = useRouter();
  const isNew = !initialData?.id;

  const initial = useMemo(
    () => ({
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      summary: initialData?.summary || "",
      categoryId: initialData?.categoryId || CATEGORIES[0].slug,
      content: initialData?.content || "",
      photographerName: initialData?.photographerName || "",
      photographerCredit: initialData?.photographerCredit || "",
      bodyPhoto: initialData?.bodyPhoto ?? null,
      // The photo field works with {objectKey, caption, altText}; covers have no caption.
      coverPhoto: initialData?.coverPhoto
        ? { objectKey: initialData.coverPhoto.objectKey, caption: "", altText: initialData.coverPhoto.altText }
        : null,
      isLeadStory: initialData?.isLeadStory || false,
    }),
    [initialData]
  );

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [summary, setSummary] = useState(initial.summary);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [content, setContent] = useState(initial.content);
  const [photographerName, setPhotographerName] = useState(initial.photographerName);
  const [photographerCredit, setPhotographerCredit] = useState(initial.photographerCredit);
  const [bodyPhoto, setBodyPhoto] = useState<ArticleBodyPhoto | null>(initial.bodyPhoto);
  const [coverPhoto, setCoverPhoto] = useState<ArticleBodyPhoto | null>(initial.coverPhoto);
  const [isBodyUploading, setIsBodyUploading] = useState(false);
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const isPhotoUploading = isBodyUploading || isCoverUploading;
  const [isLeadStory, setIsLeadStory] = useState(initial.isLeadStory);
  const [isSaving, startSaving] = useTransition();
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const dirty =
    title !== initial.title ||
    slug !== initial.slug ||
    summary !== initial.summary ||
    categoryId !== initial.categoryId ||
    content !== initial.content ||
    photographerName !== initial.photographerName ||
    photographerCredit !== initial.photographerCredit ||
    JSON.stringify(bodyPhoto) !== JSON.stringify(initial.bodyPhoto) ||
    JSON.stringify(coverPhoto) !== JSON.stringify(initial.coverPhoto) ||
    isLeadStory !== initial.isLeadStory;

  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!slugTouched && canChangeSlug) setSlug(slugFromTitle(val));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setStatusMessage(null);

    startSaving(async () => {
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
        coverPhoto: coverPhoto
          ? { objectKey: coverPhoto.objectKey, altText: coverPhoto.altText }
          : null,
        ...(canSetLeadStory && { isLeadStory }),
      });

      if (res.success && res.data) {
        if (isNew) {
          router.replace(ADMIN_ROUTES.ARTICLE_EDIT(res.data.id));
        } else {
          onSaved?.();
        }
        router.refresh();
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setStatusMessage({
          type: "error",
          text: fieldError || res.error || "Failed to save article.",
        });
      }
    });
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

      <fieldset disabled={!canEdit || isSaving} className="contents">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Input
              id="article-title"
              label="Article Title (ප්‍රධාන සිරස්තලය)"
              placeholder="Enter article title..."
              value={title}
              onChange={handleTitleChange}
              required
            />

            <Input
              id="article-slug"
              label="URL Slug (Canonical Link Identifier)"
              placeholder="e.g. cricket-world-cup-final (leave empty to create one)"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              disabled={!canChangeSlug}
              helperText={
                canChangeSlug
                  ? "Lowercase English letters, numbers and hyphens. Leave empty for a Sinhala title and one is made for you."
                  : "Locked: this article has been published, so its link can't change."
              }
            />

            <Textarea
              id="article-summary"
              label="Summary / Lead Paragraph (සාරාංශය)"
              placeholder="Enter a brief summary for home cards and SEO..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              required
            />

            <ArticlePhotoField
              label="Cover Photo (ප්‍රධාන ඡායාරූපය)"
              withCaption={false}
              testIdPrefix="cover-photo"
              value={coverPhoto}
              onChange={setCoverPhoto}
              onUploadingChange={setIsCoverUploading}
            />

            <ArticleEditor initialContent={content} onChange={setContent} />

            <ArticlePhotoField
              value={bodyPhoto}
              onChange={setBodyPhoto}
              onUploadingChange={setIsBodyUploading}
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

              {canSetLeadStory && (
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
              )}
              {canSetLeadStory && isLeadStory && !initial.isLeadStory && (
                <p className="text-xs text-muted-foreground">
                  Saving replaces the current lead story on the homepage.
                </p>
              )}

              {canEdit && (
                <div className="pt-4 border-t border-border flex flex-col gap-2">
                  <Button type="submit" isLoading={isSaving} disabled={isPhotoUploading || (!isNew && !dirty)}>
                    {isNew ? "Create Draft" : "Save Changes"}
                  </Button>
                  {isPhotoUploading && (
                    <p className="text-xs text-muted-foreground">
                      Waiting for the photo to finish uploading…
                    </p>
                  )}
                  {!isNew && dirty && (
                    <p className="text-xs text-amber-600 dark:text-amber-400">You have unsaved changes.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </fieldset>
    </form>
  );
};
