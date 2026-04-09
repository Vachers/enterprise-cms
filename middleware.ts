import { auth } from "@/lib/auth/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_ROLES = ["admin", "editor"];
const AUTHOR_ROLES = ["admin", "editor", "author"];

export default auth((req) => {
  const { nextUrl, auth: session } = req as any;
  const pathname = nextUrl.pathname;

  // Protect admin routes
  if (pathname.startsWith("/admin")) {
    if (!session?.user) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(pathname), req.url));
    }
    if ((session.user as any).isBlocked) {
      return NextResponse.redirect(new URL("/login?error=blocked", req.url));
    }
    if (!ADMIN_ROLES.includes((session.user as any).role)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Protect API write routes
  if (
    pathname.startsWith("/api/posts") ||
    pathname.startsWith("/api/categories") ||
    pathname.startsWith("/api/tags") ||
    pathname.startsWith("/api/media") ||
    pathname.startsWith("/api/ai")
  ) {
    const method = req.method;
    if (["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if ((session.user as any).isBlocked) {
        return NextResponse.json({ error: "Account blocked" }, { status: 403 });
      }
    }
  }

  // Redirect authenticated users away from auth pages
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (session?.user) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Onboarding redirect
  if (session?.user && !(session.user as any).onboardingCompleted) {
    if (!pathname.startsWith("/onboarding") && !pathname.startsWith("/api") && !pathname.startsWith("/_next")) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public|images|fonts).*)",
  ],
};
