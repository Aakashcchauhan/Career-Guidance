import { NextResponse } from "next/server";

// Old URLs from the Vite site. Checked with exact, case-sensitive comparisons here
// because next.config redirects match case-insensitively ("/Dashboard" would
// also catch "/dashboard" and loop).
const EXACT = {
  "/CourseRoadmap": "/roadmap",
  "/Dashboard": "/dashboard",
  "/Interview": "/interview",
  "/interview-questions": "/interview",
  "/auth/login": "/login",
  "/auth/signup": "/signup",
  "/AuthError": "/login",
};

export function proxy(request) {
  const { pathname } = request.nextUrl;
  let target = EXACT[pathname];
  if (!target && pathname.startsWith("/CourseRoadmap/")) {
    target = `/roadmap/${pathname.slice("/CourseRoadmap/".length).toLowerCase()}`;
  }
  if (!target) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/CourseRoadmap/:path*", "/Dashboard", "/Interview", "/interview-questions", "/auth/:path*", "/AuthError"],
};
