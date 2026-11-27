import { apiFetch } from "@/lib/api-client";
import { WeatherData } from "../types";

/**
 * Current Colombo weather, or null when it's unavailable. The backend keeps
 * readings for 15 minutes and falls back to the last good one, so this never
 * holds up the page; null simply hides the weather card (WEATHER-01).
 */
export async function getCurrentWeather(): Promise<WeatherData | null> {
  try {
    return await apiFetch<WeatherData>("/api/v1/weather", { timeoutMs: 3000 });
  } catch (error) {
    console.warn("[weather] unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}
