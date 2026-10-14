import { NextResponse } from "next/server";
import { getActiveTickerItems } from "@/features/ticker/queries/tickerQueries";

export async function GET() {
  const items = await getActiveTickerItems();
  return NextResponse.json({
    success: true,
    data: items,
  });
}
