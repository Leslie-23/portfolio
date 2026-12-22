import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // lets a phone on the same Wi-Fi open the dev server (http://<this computer's address>:3000) to test on a real device
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  // the old site had more routes; their content now lives in Work and About
  async redirects() {
    return [
      { source: "/bench", destination: "/work?filter=Tools", permanent: true },
      { source: "/archive", destination: "/work", permanent: true },
      { source: "/toolkit", destination: "/about", permanent: true },
      { source: "/infra", destination: "/about", permanent: true },
    ];
  },
  // stop announcing "X-Powered-By: Next.js" on every response (it tells an attacker nothing they need, so don't hand it over)
  poweredByHeader: false,
  // Security headers on every page. Deliberately NOT here: a Content-Security-Policy (the site loads fonts, images and live sites in frames from
  // many places, and a strict one would need careful testing), and HSTS "includeSubDomains" / "preload" (they would also bind shop., school. and
  // every other subdomain, and are hard to undo).
  async headers() {
    const headers = [
      // only talk to this site over HTTPS, for the next year (browsers ignore this over plain http, so it is safe to send everywhere)
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
      // never guess a file's type: a file is what the server says it is
      { key: "X-Content-Type-Options", value: "nosniff" },
      // when someone follows a link off this site, tell them the site but not the exact page
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // nobody else can put this site inside their own page (clickjacking); the old header and the modern one, for older browsers
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      // this site never needs the camera, microphone, location or payment sheet
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    ];
    // the payment panel is plain HTML with no scripts, so it can have a strict policy (a later rule wins for the same header)
    const panel = [{ key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" }];
    return [
      { source: "/:path*", headers },
      { source: "/:path*", has: [{ type: "host" as const, value: "payment.leslieajayi.com" }], headers: panel },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
