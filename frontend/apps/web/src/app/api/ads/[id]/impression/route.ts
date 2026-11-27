import { NextRequest } from "next/server";
import { apiFetch } from "@/lib/api-client";
import { ensureReaderId, readerHeaders } from "@/lib/reader";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** An ad was seen (sent by the browser with sendBeacon). Always answers 204. */
export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (UUID.test(id)) {
    try {
      const reader = await ensureReaderId();
      await apiFetch<void>(`/api/v1/ads/${id}/impression`, {
        method: "POST",
        headers: await readerHeaders(reader),
      });
    } catch {
      // Counting is best-effort; never bother the reader with it.
    }
  }
  return new Response(null, { status: 204 });
}
