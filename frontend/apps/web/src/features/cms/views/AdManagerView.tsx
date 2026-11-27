import React from "react";
import { requirePermission } from "@/lib/auth";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { getCmsAds } from "../../ads/queries/adQueries";
import { AdManagerClient } from "../components/AdManagerClient";

/** The page is wrapped in an AccessGate for "ads.manage"; this checks again. */
export const AdManagerView: React.FC = async () => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.ADS_MANAGE);
  const ads = await getCmsAds(token);
  return <AdManagerClient initialAds={ads} />;
};
