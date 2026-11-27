import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast first check for CMS pages: no session cookie -> go to the login page
 * (remembering where you were going). This only checks that a cookie exists;
 * the CMS shell and every server action then check the session with the
 * backend, which is the real protection.
 */

const SESSION_COOKIE = "sandeshaya_session"; // same as lib/auth.ts
const PUBLIC_ADMIN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_ADMIN_PAGES.some((page) => pathname === page)) {
    return NextResponse.next();
  }

  if (!request.cookies.get(SESSION_COOKIE)?.value) {
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
