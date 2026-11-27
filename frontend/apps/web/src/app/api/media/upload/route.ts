import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { ApiError, apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import type { MediaAsset } from "@/features/media/types";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Staff photo upload. The browser posts the file here (same site, with the
 * HttpOnly session cookie); this forwards it to the backend, which checks
 * the image, re-encodes it and stores it. No storage keys ever reach the browser.
 */
export async function POST(request: NextRequest) {
  let session;
  try {
    session = await requirePermission(EDITOR_PERMISSIONS.MEDIA_UPLOAD);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please sign in.";
    const status = message.includes("sign in") ? 401 : 403;
    return NextResponse.json({ success: false, error: message }, { status });
  }

  // Refuse oversized uploads before reading them.
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BYTES + 64 * 1024) {
    return NextResponse.json(
      { success: false, error: "This image is larger than 10MB. Please choose a smaller file." },
      { status: 413 }
    );
  }

  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return NextResponse.json({ success: false, error: "No file was received." }, { status: 400 });
  }
  const entry = incoming.get("file");
  // A form field is either text or a file; don't rely on `instanceof File`,
  // which differs between runtimes.
  if (!entry || typeof entry === "string") {
    return NextResponse.json({ success: false, error: "No file was received." }, { status: 400 });
  }
  const file = entry as File;

  const outgoing = new FormData();
  outgoing.append("file", file, file.name);
  const credit = incoming.get("creditLine");
  if (typeof credit === "string" && credit.trim()) outgoing.append("credit_line", credit.trim());

  try {
    const asset = await apiFetch<MediaAsset>("/api/v1/cms/media", {
      method: "POST",
      token: session.token,
      form: outgoing,
      timeoutMs: 60_000,
    });
    return NextResponse.json({ success: true, data: asset }, { status: 201 });
  } catch (error) {
    const status = error instanceof ApiError && error.status >= 400 ? error.status : 502;
    return NextResponse.json({ success: false, error: userMessage(error) }, { status });
  }
}
