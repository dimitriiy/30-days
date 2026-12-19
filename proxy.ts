import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

import { AUTH_TOKEN_KEY } from "./app/api/auth/consts";
import { speechCacheControl } from "./server/speech/access";

const publicPaths = ["/api/"];

function isPublicPath(pathname: string): boolean {
  return publicPaths.some((p) => pathname.startsWith(p));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/speech" || pathname.startsWith("/speech/")) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", speechCacheControl);
    return response;
  }

  if (
    pathname === "/api/auth/login" ||
    pathname === "/api/auth/register" ||
    pathname === "/api/free" ||
    pathname === "/api/guitar/progress" ||
    pathname === "/api/github-webhook"
  ) {
    return NextResponse.next();
  }
  if (!isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const store = await cookies();
  const cooka = store.get(AUTH_TOKEN_KEY);

  if (!cooka?.value) {
    store.delete(AUTH_TOKEN_KEY);
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*", "/profile/:path*", "/speech/:path*"],
};
