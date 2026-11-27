import React from "react";
import { WeatherData } from "../types";

export interface WeatherCardProps {
  weather: WeatherData | null;
  /** Optional line shown across the top of the card, e.g. today's date. */
  topLine?: React.ReactNode;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather, topLine }) => {
  // Graceful degradation: return null if weather fetch failed
  if (!weather) return null;

  const conditions = (
    <div className="h-12 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="text-xl shrink-0" aria-hidden="true">
          {weather.icon ?? "🌤️"}
        </span>
        <div className="leading-tight">
          <div className="font-bold text-foreground truncate max-w-[120px] sm:max-w-none">
            {weather.citySinhala}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {weather.conditionSinhala}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-right">
        <div>
          <div className="text-sm font-black text-foreground">
            {weather.temperatureC}°C
          </div>
          <div className="text-[10px] text-muted-foreground">
            ආර්ද්‍රතාව {weather.humidity}%
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      aria-label="කාලගුණ තොරතුරු (Weather conditions)"
      title={
        weather.stale
          ? "Weather service is temporarily unavailable; showing the last reading."
          : `${weather.condition}, updated ${new Date(weather.updatedAt).toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" })}`
      }
      data-testid="weather-card"
      className="rounded-lg border border-border bg-card px-3 sm:px-4 shadow-xs text-xs"
    >
      {topLine && (
        <div className="pt-2 pb-1.5 border-b border-border font-medium text-foreground">
          {topLine}
        </div>
      )}
      {conditions}
    </div>
  );
};
