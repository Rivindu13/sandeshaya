import React from "react";
import { WeatherData } from "../types";

export interface WeatherCardProps {
  weather: WeatherData | null;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather }) => {
  // Graceful degradation: return null if weather fetch failed
  if (!weather) return null;

  return (
    <div
      aria-label="කාලගුණ තොරතුරු (Weather conditions)"
      className="h-12 rounded-lg border border-border bg-card px-3 sm:px-4 shadow-xs flex items-center justify-between text-xs"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-xl shrink-0" aria-hidden="true">
          🌤️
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
};
