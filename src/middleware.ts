import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isVendorRoute = pathname.startsWith("/vendor");
  const isDashboardRoute = pathname.startsWith("/dashboard");

  if (!token) {
    if (isAdminRoute || isVendorRoute || isDashboardRoute) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
    return NextResponse.next();
  }

  // Role checks
  if (isAdminRoute && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isVendorRoute && token.role !== "VENDOR" && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isDashboardRoute && token.role !== "CUSTOMER" && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/vendor/:path*", "/dashboard/:path*"],
};
