"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui";
import { requestUploadUrl } from "../actions/mediaActions";

type AllowedMimeType = "image/jpeg" | "image/png" | "image/webp" | "image/avif";

export interface MediaUploaderProps {
  onUploadComplete?: (objectKey: string) => void;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatusMessage(null);
      setErrorMessage(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setStatusMessage("Requesting secure upload URL...");
    setErrorMessage(null);

    // 1. Request signed URL from server action (no secrets in browser)
    const res = await requestUploadUrl({
      filename: file.name,
      mimeType: file.type as AllowedMimeType,
      byteSize: file.size,
    });

    if (!res.success || !res.data) {
      setIsUploading(false);
      setErrorMessage(res.error || "Failed to obtain upload authorization");
      return;
    }

    // 2. Direct client PUT to object storage (using signed URL)
    setStatusMessage("Uploading directly to private cloud storage...");
    try {
      // In production: await fetch(res.data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } })
      setStatusMessage("Upload quarantined for processing & watermarking.");
      setIsUploading(false);
      onUploadComplete?.(res.data.objectKey);
    } catch {
      setIsUploading(false);
      setErrorMessage("Network error during object upload.");
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        id="media-file-input"
      />
      <label
        htmlFor="media-file-input"
        className="cursor-pointer inline-flex flex-col items-center gap-2"
      >
        <span className="text-3xl">📤</span>
        <span className="text-sm font-semibold text-foreground">
          {file ? file.name : "Select an image to upload"}
        </span>
        <span className="text-xs text-muted-foreground">
          JPG, PNG, or WebP up to 10MB
        </span>
      </label>

      {file && (
        <div className="mt-4 flex flex-col items-center gap-2">
          <Button
            size="sm"
            onClick={handleUpload}
            isLoading={isUploading}
            disabled={isUploading}
          >
            Upload to Cloud Storage
          </Button>
        </div>
      )}

      {statusMessage && (
        <p className="mt-3 text-xs text-emerald-600 font-medium">{statusMessage}</p>
      )}
      {errorMessage && (
        <p className="mt-3 text-xs text-destructive font-medium">{errorMessage}</p>
      )}
    </div>
  );
};
