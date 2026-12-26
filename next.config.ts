import type { NextConfig } from "next";

type Redirect = Awaited<
  ReturnType<NonNullable<NextConfig["redirects"]>>
>[number];

const isDev = process.env.NODE_ENV === "development";

// Google hosts are allowed only where Google tracking is configured (same rules as
// src/lib/analytics.ts), so staging keeps the stricter policy.
const gtmOn = /^GTM-[A-Z0-9]{4,12}$/.test(
  process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "",
);
const analyticsOn =
  gtmOn ||
  /^G-[A-Z0-9]{4,20}$/.test(
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "",
  );
const gtm = analyticsOn ? " https://*.googletagmanager.com" : "";
const ga = analyticsOn ? " https://*.google-analytics.com" : "";
const gaApi = analyticsOn ? " https://*.analytics.google.com" : "";

// Google Tag Manager runs Google Analytics 4 and Google Ads from inside the container,
// so it needs what those tags need. Hosts are taken from Google's CSP guide for
// GTM, GA4, Google Ads and Tag Assistant preview mode
// (developers.google.com/tag-platform/security/guides/csp). The UK domain is listed
// because Google does not allow a wildcard for the ending. Another tag added in
// GTM later may need its own host here: Tag Assistant lists what the policy blocks.
const gtmScript = gtmOn
  ? " https://tagmanager.google.com https://www.googleadservices.com https://www.google.com"
  : "";
const gtmStyle = gtmOn
  ? " https://www.googletagmanager.com https://tagmanager.google.com https://fonts.googleapis.com"
  : "";
const gtmImg = gtmOn
  ? " https://*.google.com https://*.google.co.uk https://*.g.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com https://ssl.gstatic.com https://www.gstatic.com"
  : "";
const gtmFont = gtmOn ? " https://fonts.gstatic.com data:" : "";
const gtmConnect = gtmOn
  ? " https://*.google.com https://*.google.co.uk https://*.g.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com https://ad.doubleclick.net"
  : "";
const gtmFrame = gtmOn ? " https://www.googletagmanager.com" : "";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${gtm}${gtmScript}`,
  `style-src 'self' 'unsafe-inline'${gtmStyle}`,
  `img-src 'self' blob: data: https://res.cloudinary.com https://tile.openstreetmap.org${gtm}${ga}${gtmImg}`,
  `font-src 'self'${gtmFont}`,
  "media-src 'self' https://res.cloudinary.com",
  `connect-src 'self'${gtm}${ga}${gaApi}${gtmConnect}`,
  ...(gtmOn ? [`frame-src${gtmFrame}`] : []),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
);
const bareHost = siteUrl.hostname.startsWith("www.")
  ? siteUrl.hostname.slice(4)
  : null;

const hostRedirects: Redirect[] = bareHost
  ? [
      {
        source: "/:path(.*)",
        has: [{ type: "host", value: bareHost.replaceAll(".", "\\.") }],
        destination: `${siteUrl.origin}/:path`,
        statusCode: 301,
      },
    ]
  : [];

const directory = "/uk/ev-charger-installers";
const profiles = "/uk/installer";
const legacyRedirects: Redirect[] = [
  // The accreditations page moved under /uk/ and became the overview of every scheme.
  {
    source: "/electrician-accreditations",
    destination: "/uk/accreditations/",
    statusCode: 301,
  },
  // The search page moved under /uk/ (one search page per country). The query is kept.
  {
    source: "/search",
    destination: "/uk/search/",
    statusCode: 301,
  },
  {
    source: "/ev-charger-installers",
    destination: `${directory}/`,
    statusCode: 301,
  },
  {
    source: "/ev-charger-installers/:location",
    destination: `${directory}/:location/`,
    statusCode: 301,
  },
  {
    source: "/ev-charger-installers/:location/page/:number",
    destination: `${directory}/:location/page/:number/`,
    statusCode: 301,
  },
  {
    source: "/ev-charger-installers/:location/:installer",
    destination: `${profiles}/:installer/`,
    statusCode: 301,
  },
  {
    source: `${directory}/:location/:installer`,
    destination: `${profiles}/:installer/`,
    statusCode: 301,
  },
];

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  // Every page URL ends with a slash; /about answers with a redirect to /about/.
  trailingSlash: true,
  async redirects() {
    return [...hostRedirects, ...legacyRedirects];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // The icons keep one address for good, so they can be cached for a day.
        source:
          "/:icon(favicon.ico|favicon-96x96.png|icon.svg|apple-touch-icon.png)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
