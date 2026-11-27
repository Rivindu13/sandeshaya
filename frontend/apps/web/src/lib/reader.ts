import { cookies } from "next/headers";
import { clientIpHeader } from "@/lib/auth";

/**
 * Anonymous reader id: a random value in an HttpOnly cookie, so we can allow
 * one like per browser and limit comment spam without reader accounts.
 * It identifies a browser, not a person, and the backend stores only a
 * keyed hash of it. Server-only.
 */
export const READER_COOKIE = "sandeshaya_reader";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

function newReaderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Buffer.from(bytes).toString("base64url");
}

/** The browser's reader id, if it already has one (works while rendering). */
export async function getReaderId(): Promise<string | null> {
  try {
    return (await cookies()).get(READER_COOKIE)?.value || null;
  } catch {
    return null;
  }
}

/** The reader id, creating the cookie first if needed (server actions only). */
export async function ensureReaderId(): Promise<string> {
  const existing = await getReaderId();
  if (existing && /^[A-Za-z0-9_-]{20,64}$/.test(existing)) return existing;

  const id = newReaderId();
  (await cookies()).set(READER_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
  return id;
}

/** Headers that tell the backend which browser (and IP) this is. */
export async function readerHeaders(readerId: string | null): Promise<Record<string, string>> {
  return { ...(readerId ? { "X-Reader-Id": readerId } : {}), ...(await clientIpHeader()) };
}
