import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { WeatherCard } from "../WeatherCard";
import { WeatherData } from "../../types";

const mockWeather: WeatherData = {
  city: "Colombo",
  citySinhala: "කොළඹ",
  temperatureC: 29,
  condition: "Partly Cloudy",
  conditionSinhala: "අර්ධ වශයෙන් වලාකුළු සහිතයි",
  humidity: 78,
  fetchedAt: "2026-10-18T05:00:00.000Z",
};

describe("WeatherCard", () => {
  it("renders weather information with temperature and humidity", () => {
    render(<WeatherCard weather={mockWeather} />);

    expect(screen.getByText("කොළඹ")).toBeInTheDocument();
    expect(screen.getByText("අර්ධ වශයෙන් වලාකුළු සහිතයි")).toBeInTheDocument();
    expect(screen.getByText("29°C")).toBeInTheDocument();
    expect(screen.getByText("ආර්ද්‍රතාව 78%")).toBeInTheDocument();
  });

  it("returns null when weather is null", () => {
    const { container } = render(<WeatherCard weather={null} />);
    expect(container.firstChild).toBeNull();
  });
});
