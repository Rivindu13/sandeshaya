"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Button, Input } from "@/components/ui";
import { mediaUrl, uploadImage } from "@/features/media/upload";
import type { ArticleBodyPhoto } from "../types";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AcceptedType = (typeof ACCEPTED_TYPES)[number];
const MAX_BYTES = 10 * 1024 * 1024; // 10MB, same limit the upload action enforces

/** Returns an error message for files the upload would reject, or null if OK. */
export function validatePhotoFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type as AcceptedType)) {
    return "Only JPG, PNG or WebP images can be added.";
  }
  if (file.size > MAX_BYTES) {
    return "This image is larger than 10MB. Please choose a smaller file.";
  }
  return null;
}

export interface ArticlePhotoFieldProps {
  value: ArticleBodyPhoto | null;
  onChange: (photo: ArticleBodyPhoto | null) => void;
  /** Lets the form block saving while an upload is still running. */
  onUploadingChange?: (isUploading: boolean) => void;
  /** Heading of the box. */
  label?: string;
  /** Ask for a caption (the cover photo has none). Defaults to true. */
  withCaption?: boolean;
  /** Used to give each field its own test ids. */
  testIdPrefix?: string;
}

/**
 * A photo for an article (the cover, or the photo after the body). Editors
 * drag an image onto the drop zone or click it to pick a file. It is
 * uploaded straight away: the backend checks it, strips hidden data, makes
 * the web sizes, and returns its key, which is all the article stores.
 */
export const ArticlePhotoField: React.FC<ArticlePhotoFieldProps> = ({
  value,
  onChange,
  onUploadingChange,
  label = "Photo After Article Body (ඡායාරූපය)",
  withCaption = true,
  testIdPrefix = "article-photo",
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Free the local preview when it is replaced or the form closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const setUploading = (next: boolean) => {
    setIsUploading(next);
    onUploadingChange?.(next);
  };

  const handleFile = async (file: File) => {
    const problem = validatePhotoFile(file);
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);

    const res = await uploadImage(file);

    if (!res.success || !res.data) {
      setUploading(false);
      setPreviewUrl(null);
      setFileName(null);
      setError(res.error || "The photo could not be uploaded. Please try again.");
      return;
    }

    setUploading(false);
    onChange({
      objectKey: res.data.objectKey,
      caption: value?.caption ?? "",
      altText: value?.altText ?? "",
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    // Allow picking the same file again after removing it.
    e.target.value = "";
  };

  // dragenter/dragleave also fire for child elements; count depth so the
  // highlight doesn't flicker while the pointer moves over the zone's text.
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // required so the browser allows dropping here
    e.dataTransfer.dropEffect = "copy";
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setFileName(null);
    setError(null);
    onChange(null);
  };

  const hasPhoto = Boolean(value || previewUrl);
  // A photo saved earlier: show the processed copy from the site.
  const savedUrl = mediaUrl(value?.objectKey, "article");
  const shownUrl = previewUrl || savedUrl;

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-border text-xs text-muted-foreground">
        <span className="font-semibold uppercase tracking-wider">{label}</span>
        <span>Optional</span>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleInputChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        data-testid={`${testIdPrefix}-input`}
      />

      {!hasPhoto ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Add a photo: drag an image here, or press Enter to choose a file"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          data-testid={`${testIdPrefix}-dropzone`}
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isDragging
              ? "border-primary bg-primary/10"
              : "border-border hover:border-muted-foreground hover:bg-secondary/50"
          }`}
        >
          <svg
            className={`h-10 w-10 ${isDragging ? "text-primary" : "text-muted-foreground"}`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21zM13.5 8.25h.008v.008H13.5V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
            />
          </svg>
          <span className="text-sm font-semibold text-foreground">
            {isDragging ? "Drop the photo here" : "Drag & drop a photo here"}
          </span>
          <span className="text-xs text-muted-foreground">
            or <span className="font-semibold text-primary underline">browse your files</span>
            {" · "}JPG, PNG or WebP up to 10MB
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            className="relative overflow-hidden rounded-lg border border-border bg-muted"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {shownUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob preview / CMS preview, not worth optimising
              <img
                src={shownUrl}
                alt={value?.altText || "Selected photo preview"}
                className="max-h-80 w-full object-contain"
              />
            ) : (
              <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
                Photo attached ({value?.objectKey})
              </div>
            )}
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-sm font-semibold text-foreground">
                Uploading photo…
              </div>
            )}
            {isDragging && !isUploading && (
              <div className="absolute inset-0 flex items-center justify-center border-2 border-dashed border-primary bg-primary/10 text-sm font-semibold text-foreground">
                Drop to replace the photo
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">
              {isUploading ? "Uploading" : "Uploaded"}
              {fileName ? `: ${fileName}` : ""}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
              >
                Replace
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleRemove}
                disabled={isUploading}
              >
                Remove
              </Button>
            </div>
          </div>

          {value && (
            <div className={`grid grid-cols-1 gap-4 ${withCaption ? "sm:grid-cols-2" : ""}`}>
              {withCaption && (
                <Input
                  id={`${testIdPrefix}-caption`}
                  label="Caption (ශීර්ෂ පාඨය)"
                  placeholder="Shown under the photo"
                  value={value.caption}
                  onChange={(e) => onChange({ ...value, caption: e.target.value })}
                />
              )}
              <Input
                id={`${testIdPrefix}-alt`}
                label="Image description (for screen readers)"
                placeholder="Describe what the photo shows"
                value={value.altText}
                onChange={(e) => onChange({ ...value, altText: e.target.value })}
                required
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
