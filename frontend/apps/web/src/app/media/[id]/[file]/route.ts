import { NextRequest, NextResponse } from "next/server";

const API = (process.env.API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const FILES = new Set(["article.webp", "thumb.webp", "download.jpg"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Public images: /media/<id>/article.webp, thumb.webp or download.jpg.
 * Passed through from the backend (which stays private). Only processed
 * copies exist here; originals are never served. A CDN can replace this later.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; file: string }> }
) {
  const { id, file } = await params;
  if (!UUID.test(id) || !FILES.has(file)) {
    return new NextResponse("Not found", { status: 404 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${API}/api/v1/media/${id}/${file}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return new NextResponse("Image temporarily unavailable", { status: 503 });
  }
  if (!upstream.ok) {
    return new NextResponse("Not found", { status: upstream.status === 404 ? 404 : 502 });
  }

  const headers = new Headers();
  for (const name of ["content-type", "cache-control", "content-disposition", "content-length"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("X-Content-Type-Options", "nosniff");
  return new NextResponse(upstream.body, { status: 200, headers });
}
