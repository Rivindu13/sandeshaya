import { TickerItem } from "../types";

const SAMPLE_TICKERS: TickerItem[] = [
  {
    id: "tick-01",
    text: "විශේෂ නිවේදනය: හෙට දිනයේ දිවයිනේ ප්‍රදේශ කිහිපයකට වැසි අපේක්ෂා කෙරේ.",
    priority: 1,
    isActive: true,
    createdAt: "2026-10-14T08:00:00.000Z",
  },
  {
    id: "tick-02",
    text: "කොළඹ කොටස් වෙළෙඳපොළ සමස්ත මිල දර්ශකය අද දිනයේ ඒකක 45කින් ඉහළට.",
    linkUrl: "/article/central-bank-reports-export-revenue-growth",
    priority: 2,
    isActive: true,
    createdAt: "2026-10-14T07:00:00.000Z",
  },
  {
    id: "tick-03",
    text: "පාර්ලිමේන්තුවේ සභාවාරය හෙට පෙරවරු 9.30ට යළි රැස්වීමට නියමිතයි.",
    priority: 3,
    isActive: true,
    createdAt: "2026-10-14T06:00:00.000Z",
  },
];

export async function getActiveTickerItems(): Promise<TickerItem[]> {
  return SAMPLE_TICKERS.filter((item) => item.isActive);
}
