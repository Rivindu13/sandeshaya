import { NextRequest, NextResponse } from "next/server";
import { apiFetch } from "@/lib/api-client";
import { ensureReaderId, readerHeaders } from "@/lib/reader";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Ad click: count it (once per reader), then send the reader to the
 * advertiser. Only https:// destinations (or our own articles) are followed,
 * so this can never be used as an open redirect to other schemes.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const home = new URL("/", request.url);
  if (!UUID.test(id)) return NextResponse.redirect(home);

  try {
    const reader = await ensureReaderId();
    const { destinationUrl } = await apiFetch<{ destinationUrl: string }>(`/api/v1/ads/${id}/click`, {
      method: "POST",
      headers: await readerHeaders(reader),
    });
    if (/^https:\/\//i.test(destinationUrl)) return NextResponse.redirect(destinationUrl);
    if (/^\/article\/[a-z0-9-]+$/.test(destinationUrl)) {
      return NextResponse.redirect(new URL(destinationUrl, request.url));
    }
  } catch {
    // Paused/ended ad or backend down: go to the homepage rather than an error.
  }
  return NextResponse.redirect(home);
}
