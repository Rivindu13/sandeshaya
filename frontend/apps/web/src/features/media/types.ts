/** One uploaded photo, as GET/POST /api/v1/cms/media return it. */
export interface MediaAsset {
  id: string;
  /** What articles store to refer to the photo: "uploads/<id>". */
  objectKey: string;
  originalFilename: string | null;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  creditLine: string | null;
  uploadedBy: string | null;
  /** True when an article uses it (it can't be deleted then). */
  inUse: boolean;
  createdAt: string;
  /** Website paths of the processed copies. */
  url: string;
  thumbnailUrl: string;
  downloadUrl: string;
}

export type MediaRendition = "article" | "thumb" | "download";
