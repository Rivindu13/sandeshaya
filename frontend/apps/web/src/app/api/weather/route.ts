import { NextResponse } from "next/server";
import { getCurrentWeather } from "@/features/weather/services/weatherService";

export async function GET() {
  const weather = await getCurrentWeather();
  return NextResponse.json({
    success: true,
    data: weather,
  });
}
