/** A live alert as the public ticker shows it. */
export interface TickerItem {
  id: string;
  text: string;
  /** "/article/<slug>" or an https:// address. */
  linkUrl?: string | null;
  /** 0 = Normal, 1 = High, 2 = Urgent. Higher shows first. */
  priority: number;
  createdAt: string;
  /** Only in the CMS list. */
  isActive?: boolean;
}

/** An alert in the CMS manager, with its current state. */
export interface CmsTickerItem extends TickerItem {
  isActive: boolean;
  expiresAt: string | null;
  /** "live" = showing now; "paused" by staff; "expired" past its end time. */
  status: "live" | "paused" | "expired";
  createdBy: string | null;
  updatedAt: string;
}
