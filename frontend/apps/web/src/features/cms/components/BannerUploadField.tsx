"use client";

import React, { useId, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { requestUploadUrl } from "@/features/media/actions/mediaActions";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AcceptedType = (typeof ACCEPTED_TYPES)[number];
const MAX_BYTES = 10 * 1024 * 1024; // same limit as the upload action

/** Returns an error message for banner files the upload would reject, or null if OK. */
export function validateBannerFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type as AcceptedType)) {
    return "Only JPG, PNG or WebP banners can be uploaded.";
  }
  if (file.size > MAX_BYTES) {
    return "This banner is larger than 10MB. Please choose a smaller file.";
  }
  return null;
}

/** All "WIDTHxHEIGHT" sizes in a label like "970x250 / 728x90". */
export function parseSizes(recommended: string): { width: number; height: number }[] {
  return [...recommended.matchAll(/(\d+)\s*[x×]\s*(\d+)/g)].map((m) => ({
    width: Number(m[1]),
    height: Number(m[2]),
  }));
}

/** Reads an image's real pixel size in the browser (gives up after 3s so uploads never hang). */
function readImageSize(src: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(null), 3000);
    img.onload = () => {
      clearTimeout(timer);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

export interface BannerUploadFieldProps {
  /** Current banner image (URL or local preview), or "" for none. */
  imageUrl: string;
  /** Called with the new banner's preview URL and storage key ("" / null when removed). */
  onChange: (imageUrl: string, objectKey: string | null) => void;
  /** E.g. "728x90" or "970x250 / 728x90"; used to warn about wrong sizes. */
  recommendedSize: string;
  /** Lets the dialog block saving while an upload runs. */
  onUploadingChange?: (isUploading: boolean) => void;
}

/**
 * Banner picker for an ad campaign: drag an image onto the box or click it to
 * choose a file from a folder. The file is uploaded through the signed-URL
 * upload action and previewed straight away.
 */
export const BannerUploadField: React.FC<BannerUploadFieldProps> = ({
  imageUrl,
  onChange,
  recommendedSize,
  onUploadingChange,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sizeWarning, setSizeWarning] = useState<string | null>(null);

  const setUploading = (next: boolean) => {
    setIsUploading(next);
    onUploadingChange?.(next);
  };

  const handleFile = async (file: File) => {
    const problem = validateBannerFile(file);
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setSizeWarning(null);
    const previewUrl = URL.createObjectURL(file);

    // Warn (but still allow) when the banner isn't one of the placement's sizes.
    const expected = parseSizes(recommendedSize);
    const actual = await readImageSize(previewUrl);
    if (actual && expected.length > 0) {
      const matches = expected.some((s) => s.width === actual.width && s.height === actual.height);
      if (!matches) {
        setSizeWarning(
          `This banner is ${actual.width}×${actual.height}px; this placement expects ${recommendedSize.replace(/x/g, "×")}. It may be cropped or stretched.`
        );
      }
    }

    setUploading(true);
    const res = await requestUploadUrl({
      filename: file.name,
      mimeType: file.type as AcceptedType,
      byteSize: file.size,
    });
    setUploading(false);

    if (!res.success || !res.data) {
      URL.revokeObjectURL(previewUrl);
      setSizeWarning(null);
      setError(res.error || "The banner could not be uploaded. Please try again.");
      return;
    }

    // In production the browser PUTs the file to the signed URL, as in
    // MediaUploader: await fetch(res.data.uploadUrl, { method: "PUT", body: file,
    // headers: { "Content-Type": file.type } })
    setFileName(file.name);
    onChange(previewUrl, res.data.objectKey);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = ""; // allow choosing the same file again
  };

  // dragenter/dragleave fire for child elements too; count depth so the
  // highlight doesn't flicker while the pointer crosses the box's text.
  const dragHandlers = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setIsDragging(false);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault(); // required so the browser allows dropping here
      e.dataTransfer.dropEffect = "copy";
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      if (isUploading) return;
      const file = e.dataTransfer.files?.[0];
      if (file) void handleFile(file);
    },
  };

  const openPicker = () => inputRef.current?.click();

  const remove = () => {
    setFileName(null);
    setSizeWarning(null);
    setError(null);
    onChange("", null);
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Banner Image
      </span>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleInputChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="banner-file-input"
      />

      {imageUrl ? (
        <div className="space-y-2">
          <div
            className="relative overflow-hidden rounded-md border border-border bg-muted"
            {...dragHandlers}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview or campaign URL */}
            <img
              src={imageUrl}
              alt="Banner preview"
              className="max-h-40 w-full object-contain"
            />
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-sm font-semibold text-foreground">
                Uploading banner…
              </div>
            )}
            {isDragging && !isUploading && (
              <div className="absolute inset-0 flex items-center justify-center border-2 border-dashed border-primary bg-primary/10 text-sm font-semibold text-foreground">
                Drop to replace the banner
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">{fileName ? `Uploaded: ${fileName}` : "Current banner"}</span>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={openPicker} disabled={isUploading}>
                Replace
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={remove} disabled={isUploading}>
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Add a banner: drag an image here, or press Enter to choose a file"
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          data-testid="banner-dropzone"
          {...dragHandlers}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-md border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isDragging
              ? "border-primary bg-primary/10"
              : "border-border hover:border-muted-foreground hover:bg-secondary/50"
          }`}
        >
          <svg
            className={`h-8 w-8 ${isDragging ? "text-primary" : "text-muted-foreground"}`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
          <span className="text-sm font-semibold text-foreground">
            {isUploading
              ? "Uploading banner…"
              : isDragging
                ? "Drop the banner here"
                : "Drag & drop a banner here"}
          </span>
          <span className="text-xs text-muted-foreground">
            or <span className="font-semibold text-primary underline">choose a file from a folder</span>
          </span>
          <span className="text-[11px] text-muted-foreground">
            JPG, PNG or WebP up to 10MB · Recommended {recommendedSize.replace(/x/g, "×")}
          </span>
        </div>
      )}

      {sizeWarning && (
        <p role="status" className="text-xs font-medium text-amber-600 dark:text-amber-400">
          ⚠ {sizeWarning}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
