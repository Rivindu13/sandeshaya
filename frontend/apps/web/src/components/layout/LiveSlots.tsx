import React from "react";
import { ClientDate } from "./ClientDate";
import { Container } from "@/design-system/primitives/Container";
import { WeatherCard } from "@/features/weather/components/WeatherCard";
import { getCurrentWeather } from "@/features/weather/services/weatherService";
import { AdBanner } from "@/features/ads/components/AdBanner";
import { getAdForPlacement } from "@/features/ads/queries/adQueries";

/*
 * Parts of every public page that load live data on their own (each is
 * wrapped in <Suspense> by the layout), so the rest of the page never waits
 * for the weather service or the ads.
 */

export async function LiveWeatherCard() {
  const weather = await getCurrentWeather();
  if (!weather) return null; // outage: no card, page unaffected
  return (
    <div className="ml-auto hidden w-80 md:block">
      <WeatherCard weather={weather} topLine={<ClientDate />} />
    </div>
  );
}

export async function FooterAd() {
  const ad = await getAdForPlacement("footer");
  const banner = <AdBanner ad={ad} slot="footer" />;
  if (!ad && process.env.NODE_ENV === "production") return null;
  return (
    <Container as="aside" aria-label="Sponsored advertisement" className="pb-6">
      {banner}
    </Container>
  );
}
