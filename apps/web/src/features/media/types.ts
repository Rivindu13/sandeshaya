export interface MediaAsset {
  id: string;
  articleId?: string | null;
  objectKey: string;
  rendition: "original" | "article" | "thumbnail" | "watermarked";
  mimeType: string;
  byteSize: number;
  width?: number | null;
  height?: number | null;
  photographerName?: string | null;
  creditLine?: string | null;
  processingStatus: "quarantine" | "processing" | "ready" | "failed";
  createdAt: string;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  objectKey: string;
  expiresInSeconds: number;
}
