import React from "react";
import { requirePermission } from "@/lib/auth";
import { apiFetch } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ROLES } from "@/constants/roles";
import { MediaLibraryClient } from "../components/MediaLibraryClient";
import type { MediaAsset } from "../types";

/** The shared photo library (the page is wrapped in an AccessGate for "media.upload"). */
export const MediaLibraryView: React.FC = async () => {
  const session = await requirePermission(EDITOR_PERMISSIONS.MEDIA_UPLOAD);
  const assets = await apiFetch<MediaAsset[]>("/api/v1/cms/media?limit=500", {
    token: session.token,
  });

  return (
    <MediaLibraryClient
      initialAssets={assets}
      currentUserName={session.user.name}
      isAdmin={session.user.role === ROLES.ADMIN}
    />
  );
};
