import { WeatherData } from "../types";

export async function getCurrentWeather(): Promise<WeatherData | null> {
  try {
    return {
      city: "Colombo",
      citySinhala: "කොළඹ",
      temperatureC: 30,
      condition: "Partly Cloudy",
      conditionSinhala: "මද වශයෙන් වළාකුළු සහිතයි",
      humidity: 78,
      updatedAt: "2026-10-14T08:00:00.000Z",
    };
  } catch (error) {
    console.error("Weather service fetch failed:", error);
    return null;
  }
}
