type Header = { key: string; value: string };
type HeaderRule = { source: string; headers: Header[] };

const policy = (directives: Record<string, string[]>) => Object.entries(directives).map(([name, values]) => [name, ...values].join(" ")).join("; ");

/**
 * The public pages only load files from this origin: images go through /_next/image, and prices are fetched on the server.
 * Inline scripts and styles stay allowed because static pages carry Next.js's inline bootstrap without a per-request nonce.
 */
export function publicContentSecurityPolicy(isDev = false) {
  return policy({
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "media-src": ["'self'"],
    "font-src": ["'self'"],
    "connect-src": ["'self'"],
    "frame-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "upgrade-insecure-requests": [],
  });
}

/** Sanity Studio loads its scripts, fonts, avatars and API from Sanity's domains, so it keeps only the rules that cannot break it. */
export function studioContentSecurityPolicy() {
  return policy({ "object-src": ["'none'"], "base-uri": ["'self'"], "frame-ancestors": ["'none'"], "upgrade-insecure-requests": [] });
}

export function securityHeaders(isDev = false): HeaderRule[] {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
      ],
    },
    {
      source: "/((?!studio).*)",
      headers: [
        { key: "Content-Security-Policy", value: publicContentSecurityPolicy(isDev) },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ],
    },
    {
      source: "/studio/:path*",
      headers: [
        { key: "Content-Security-Policy", value: studioContentSecurityPolicy() },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    },
  ];
}
