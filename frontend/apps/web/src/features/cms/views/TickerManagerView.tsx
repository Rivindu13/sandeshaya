import React from "react";
import { getActiveTickerItems } from "../../ticker/queries/tickerQueries";
import { TickerManagerClient } from "../components/TickerManagerClient";

export const TickerManagerView: React.FC = async () => {
  const items = await getActiveTickerItems();

  return <TickerManagerClient initialItems={items} />;
};
