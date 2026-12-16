import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self'",
  // Google Analytics 4 endpoints, per Google's CSP guidance
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Static invitation websites in public/invite/<couple>/ load Google Fonts and play a generated
// soundtrack (a blob: audio URL), so they get a slightly wider policy than the rest of the site.
const inviteCsp = csp
  .replace(
    "style-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  )
  .replace("font-src 'self'", "font-src 'self' https://fonts.gstatic.com")
  .concat("; media-src 'self' blob:");

/** Sample invitation websites, served as static pages from public/invite/<slug>/index.html. */
const invites = ["yogi-utkarsha"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Amplify sets AWS_COMMIT_ID per build. Tagging assets with it lets a browser holding a page from an
  // older deploy reload cleanly instead of requesting JavaScript files that no longer exist.
  deploymentId: process.env.AWS_COMMIT_ID?.slice(0, 12),
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Listed after the site-wide rule so its Content-Security-Policy wins on these paths
      {
        source: "/invite/:path*",
        headers: [{ key: "Content-Security-Policy", value: inviteCsp }],
      },
    ];
  },
  async rewrites() {
    // Serve /invite/<slug> from the folder's index.html without showing it in the address bar
    return invites.map((slug) => ({
      source: `/invite/${slug}`,
      destination: `/invite/${slug}/index.html`,
    }));
  },
  async redirects() {
    // The old site was served as a single static file.
    return [{ source: "/index.html", destination: "/", permanent: true }];
  },
};

export default nextConfig;
