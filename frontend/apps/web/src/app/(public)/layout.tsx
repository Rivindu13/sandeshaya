import React, { Suspense } from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { FooterAd, LiveWeatherCard } from "@/components/layout/LiveSlots";

/**
 * Public site shell. The weather card and footer ad load on their own, so a
 * slow or failed weather/ads request never holds up or breaks the page.
 */
export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteLayout
      weatherSlot={
        <Suspense fallback={null}>
          <LiveWeatherCard />
        </Suspense>
      }
      footerAd={
        <Suspense fallback={null}>
          <FooterAd />
        </Suspense>
      }
    >
      {children}
    </SiteLayout>
  );
}
