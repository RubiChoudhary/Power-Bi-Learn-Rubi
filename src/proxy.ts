import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isPublicContentApiPath,
  isPublicPagePath,
} from "@/lib/publicRoutes";

const SESSION_COOKIE_NAME = "learn_rubi_session";
const GOOGLE_VERIFICATION_PATH = "/google393b5772ade2ca94.html";
const PUBLIC_API_PREFIXES = ["/api/auth/", "/api/health"];

function isPublicPath(pathname: string, method: string): boolean {
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === GOOGLE_VERIFICATION_PATH ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$/i.test(pathname)
  ) {
    return true;
  }

  return (
    isPublicPagePath(pathname) ||
    PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    isPublicContentApiPath(pathname, method)
  );
}

/**
 * Optimistic Next.js 16 Proxy guard: allows public content reads and requires
 * a session cookie for private pages and data APIs.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isPublicPath(pathname, request.method)) {
    return NextResponse.next();
  }

  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (hasCookie) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Please sign in to access this data.",
        },
      },
      { status: 401 }
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
