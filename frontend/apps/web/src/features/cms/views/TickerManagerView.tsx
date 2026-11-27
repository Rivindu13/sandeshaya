import React from "react";
import { requirePermission } from "@/lib/auth";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { getCmsTickerItems } from "../../ticker/queries/tickerQueries";
import { TickerManagerClient } from "../components/TickerManagerClient";

/** The page is wrapped in an AccessGate for "ticker.manage"; this checks again. */
export const TickerManagerView: React.FC = async () => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.TICKER_MANAGE);
  const items = await getCmsTickerItems(token);

  return <TickerManagerClient initialItems={items} />;
};
