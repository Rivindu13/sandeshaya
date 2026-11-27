import { ROLES, type UserRole } from "./roles";

/**
 * Things the Admin can switch on or off for each Editor.
 * The Admin always has every permission, plus two that are never given to
 * Editors: approving/publishing articles and managing user accounts.
 */
export const EDITOR_PERMISSIONS = {
  ARTICLES_WRITE: "articles.write",
  ARTICLES_SUBMIT: "articles.submit",
  MEDIA_UPLOAD: "media.upload",
  TICKER_MANAGE: "ticker.manage",
  ADS_MANAGE: "ads.manage",
  COMMENTS_MODERATE: "comments.moderate",
} as const;

export type EditorPermission = (typeof EDITOR_PERMISSIONS)[keyof typeof EDITOR_PERMISSIONS];

export const ALL_EDITOR_PERMISSIONS: EditorPermission[] = Object.values(EDITOR_PERMISSIONS);

export const PERMISSION_LABELS: Record<
  EditorPermission,
  { label: string; sinhala: string; description: string }
> = {
  "articles.write": {
    label: "Write articles",
    sinhala: "ලිපි ලිවීම",
    description: "Create new articles and edit drafts.",
  },
  "articles.submit": {
    label: "Submit for review",
    sinhala: "සමාලෝචනයට යැවීම",
    description: "Send finished drafts to the Admin for approval.",
  },
  "media.upload": {
    label: "Upload photos",
    sinhala: "ඡායාරූප උඩුගත කිරීම",
    description: "Upload to the Media Library and add photos to articles.",
  },
  "ticker.manage": {
    label: "Breaking news ticker",
    sinhala: "උණුසුම් පුවත්",
    description: "Add, pause and remove breaking-news ticker items.",
  },
  "ads.manage": {
    label: "Advertisements",
    sinhala: "දැන්වීම්",
    description: "Manage ad campaigns and placements.",
  },
  "comments.moderate": {
    label: "Moderate comments",
    sinhala: "පාඨක අදහස් අනුමත කිරීම",
    description: "Approve or reject readers' comments before they appear.",
  },
};

/** What a newly created Editor can do until the Admin changes it. */
export const DEFAULT_EDITOR_PERMISSIONS: EditorPermission[] = [
  EDITOR_PERMISSIONS.ARTICLES_WRITE,
  EDITOR_PERMISSIONS.ARTICLES_SUBMIT,
  EDITOR_PERMISSIONS.MEDIA_UPLOAD,
];

/** Maximum number of Editor accounts the CMS allows. */
export const MAX_EDITORS = 3;

/** True if a user with this role and permission list may do the action. */
export function hasPermission(
  user: { role: UserRole; permissions: readonly EditorPermission[] },
  permission: EditorPermission
): boolean {
  if (user.role === ROLES.ADMIN) return true;
  return user.permissions.includes(permission);
}
