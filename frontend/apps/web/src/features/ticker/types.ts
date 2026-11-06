export interface TickerItem {
  id: string;
  text: string;
  linkUrl?: string | null;
  priority: number;
  isActive: boolean;
  createdAt: string;
}
