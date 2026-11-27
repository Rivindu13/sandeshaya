"use client";

import React, { useState } from "react";
import { Button, Input } from "@/components/ui";
import { validatePhotoFile } from "@/features/cms/components/ArticlePhotoField";
import { uploadImage } from "../upload";
import type { MediaAsset } from "../types";

export interface MediaUploaderProps {
  onUploadComplete?: (asset: MediaAsset) => void;
}

/** Media Library uploader: pick a photo, add a credit, upload. */
export const MediaUploader: React.FC<MediaUploaderProps> = ({ onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [creditLine, setCreditLine] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    setStatusMessage(null);
    const problem = validatePhotoFile(picked);
    setErrorMessage(problem);
    setFile(problem ? null : picked);
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setStatusMessage("Uploading and preparing web sizes…");
    setErrorMessage(null);

    const res = await uploadImage(file, { creditLine });
    setIsUploading(false);

    if (!res.success || !res.data) {
      setStatusMessage(null);
      setErrorMessage(res.error || "The photo could not be uploaded.");
      return;
    }
    setStatusMessage(`Uploaded ${file.name}.`);
    setFile(null);
    setCreditLine("");
    onUploadComplete?.(res.data);
  };

  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        id="media-file-input"
        data-testid="media-file-input"
      />
      <label htmlFor="media-file-input" className="cursor-pointer inline-flex flex-col items-center gap-2">
        <span className="text-3xl" aria-hidden="true">📤</span>
        <span className="text-sm font-semibold text-foreground">
          {file ? file.name : "Select a photo to upload"}
        </span>
        <span className="text-xs text-muted-foreground">
          JPG, PNG or WebP up to 10MB. Location data and other hidden details are removed.
        </span>
      </label>

      {file && (
        <div className="mt-4 mx-auto max-w-sm flex flex-col items-stretch gap-3 text-left">
          <Input
            id="media-credit"
            label="Photo credit (optional)"
            placeholder="e.g. Sandeshaya Photo Desk"
            value={creditLine}
            onChange={(e) => setCreditLine(e.target.value)}
            maxLength={255}
          />
          <Button size="sm" onClick={handleUpload} isLoading={isUploading} disabled={isUploading}>
            Upload photo
          </Button>
        </div>
      )}

      {statusMessage && <p className="mt-3 text-xs text-emerald-600 font-medium">{statusMessage}</p>}
      {errorMessage && (
        <p role="alert" className="mt-3 text-xs text-destructive font-medium">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
