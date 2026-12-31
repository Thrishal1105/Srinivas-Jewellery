const isDev = process.env.NODE_ENV !== "production";
const useHttps =
  (process.env.SITE_URL || "").startsWith("https://") ||
  process.env.VERCEL_ENV === "production";

function buildCspReportOnly(frameAncestors) {
  const scriptSrc = isDev
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : "'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "connect-src 'self'",
    "frame-src 'self' https://www.google.com https://maps.google.com",
    `frame-ancestors ${frameAncestors}`,
    "form-action 'self' https://wa.me",
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; ");
}

const baseSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy-Report-Only",
    value: buildCspReportOnly("'self'"),
  },
  ...(useHttps
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];

const strictAdminHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(), usb=(), display-capture=(), fullscreen=()",
  },
  {
    key: "Content-Security-Policy-Report-Only",
    value: buildCspReportOnly("'none'"),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: baseSecurityHeaders },
      { source: "/admin", headers: strictAdminHeaders },
      { source: "/admin/:path*", headers: strictAdminHeaders },
      { source: "/api/:path*", headers: strictAdminHeaders },
    ];
  },
};

export default nextConfig;
