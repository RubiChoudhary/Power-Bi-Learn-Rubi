import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "learn_rubi_session";
const PROTECTED_PREFIXES = ["/profile", "/admin", "/editor"];

/**
 * Optimistic Next.js 16 Proxy guard: redirects clearly unauthenticated requests
 * (no session cookie) away from protected pages before rendering.
 * Real cryptographic/DB session & role verification still executes server-side
 * inside every protected Server Component and API Route Handler.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requiresAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!requiresAuth) {
    return NextResponse.next();
  }

  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!hasCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/admin/:path*", "/editor/:path*"],
};
