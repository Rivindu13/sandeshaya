import React from "react";
import { WeatherData } from "../types";

export interface WeatherCardProps {
  weather: WeatherData | null;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather }) => {
  // Graceful degradation: return null if weather fetch failed
  if (!weather) return null;

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-xs flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🌤️</span>
        <div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            කාලගුණය ({weather.citySinhala})
          </div>
          <div className="text-sm font-bold text-foreground">
            {weather.conditionSinhala}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-2xl font-black text-foreground">
          {weather.temperatureC}°C
        </div>
        <div className="text-xs text-muted-foreground">
          ආර්ද්‍රතාව {weather.humidity}%
        </div>
      </div>
    </div>
  );
};
