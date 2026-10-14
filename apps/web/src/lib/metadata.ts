import type { Metadata } from "next";

export interface MetadataOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  publishedTime?: string;
  authors?: string[];
  section?: string;
}

export function buildMetadata({
  title,
  description,
  canonicalPath = "/",
  ogImage = "/images/og-default.jpg",
  publishedTime,
  authors,
  section,
}: MetadataOptions): Metadata {
  const siteUrl = process.env.APP_URL || "http://localhost:3000";
  const url = `${siteUrl.replace(/\/$/, "")}${canonicalPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "සන්දේශය | Sandeshaya News",
      images: [
        {
          url: ogImage.startsWith("http") ? ogImage : `${siteUrl}${ogImage}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: "si_LK",
      type: "article",
      ...(publishedTime && { publishedTime }),
      ...(authors && { authors }),
      ...(section && { section }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.startsWith("http") ? ogImage : `${siteUrl}${ogImage}`],
    },
  };
}
