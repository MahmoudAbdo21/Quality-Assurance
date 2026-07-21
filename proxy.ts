import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, VISITOR_COOKIE } from "@/lib/auth/constants";
import { verifyAdminToken } from "@/lib/auth/session-token";

function makeNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function buildCsp(nonce: string): string {
  const dev = process.env.NODE_ENV !== "production";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

function applyVisitorCookie(response: NextResponse, visitorId: string | null): void {
  if (visitorId) {
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365 * 2,
    });
  }
}

export async function proxy(request: NextRequest) {
  const nonce = makeNonce();
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const existingVisitorId = request.cookies.get(VISITOR_COOKIE)?.value;
  const newVisitorId = existingVisitorId ? null : crypto.randomUUID();
  if (newVisitorId) {
    const currentCookies = request.headers.get("cookie");
    requestHeaders.set(
      "cookie",
      `${currentCookies ? `${currentCookies}; ` : ""}${VISITOR_COOKIE}=${newVisitorId}`,
    );
  }

  const pathname = request.nextUrl.pathname;
  const isAdminLogin = pathname === "/admin/login";
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminArea && !isAdminLogin) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    const secret = process.env.AUTH_SECRET;
    const valid = Boolean(token && secret && (await verifyAdminToken(token, secret)));
    if (!valid) {
      const loginUrl = new URL("/admin/login", request.url);
      const redirectResponse = NextResponse.redirect(loginUrl);
      applyVisitorCookie(redirectResponse, newVisitorId);
      return redirectResponse;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  applyVisitorCookie(response, newVisitorId);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
