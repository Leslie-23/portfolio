import { NextResponse, type NextRequest } from "next/server";

// Keeps the payment panel on its own address: there, only the panel and the settings API answer;
// everywhere else they do not exist. The portfolio's own pages never come through here.

const HOST = "payment.leslieajayi.com";
const PANEL = /^\/(payment-admin(\/(login|logout|save))?|api\/payment-settings\/[a-z0-9-]+)$/;

export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  const { pathname } = request.nextUrl;
  if (host === HOST) {
    if (pathname === "/") return NextResponse.rewrite(new URL("/payment-admin", request.url));
    if (PANEL.test(pathname)) return NextResponse.next();
  }
  return new NextResponse(null, { status: 404 });
}

export const config = {
  matcher: [{ source: "/:path*", has: [{ type: "host", value: "payment.leslieajayi.com" }] }, "/payment-admin/:path*", "/api/payment-settings/:path*"],
};
