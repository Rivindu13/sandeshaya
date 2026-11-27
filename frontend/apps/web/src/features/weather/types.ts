/** Current Colombo weather (from the backend, which reads Open-Meteo). */
export interface WeatherData {
  city: string;
  citySinhala: string;
  temperatureC: number;
  condition: string;
  conditionSinhala: string;
  /** Emoji for the condition, e.g. "🌧️". */
  icon?: string;
  humidity: number;
  updatedAt: string;
  /** True when this is an older reading because the weather service is down. */
  stale?: boolean;
}
