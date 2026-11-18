import React from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { getCurrentWeather } from "@/features/weather/services/weatherService";

export default async function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  const weather = await getCurrentWeather();
  return <SiteLayout weather={weather}>{children}</SiteLayout>;
}
