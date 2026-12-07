/**
 * Session cookie names and flags, shared by `src/lib/session.ts` (Server
 * Components and Server Actions) and `src/proxy.ts`. Kept free of
 * `next/headers` so the proxy bundle can import it.
 */

/** Short-lived JWT access token issued by the API. */
export const ACCESS_COOKIE = "pas_access";
/** Opaque, rotating refresh token issued by the API. */
export const REFRESH_COOKIE = "pas_refresh";

/** The homeowner's session after a magic link (opaque token, httpOnly). */
export const CUSTOMER_COOKIE = "pas_customer";

/**
 * Lets the owner (or the team) see one installer profile that is waiting for approval: the
 * short-lived token from the Dashboard's preview link, kept for that profile's address only.
 */
export const PREVIEW_COOKIE = "pas_preview";
/** Matches the API's preview token lifetime (30 minutes). */
export const PREVIEW_MAX_AGE = 60 * 30;

/**
 * A plain yes/no flag, readable by scripts, set once a visitor has asked for a
 * quote. It only decides whether the footer shows a "My Quotes" link; it holds
 * no personal data and grants no access (that is `CUSTOMER_COOKIE`).
 */
export const QUOTED_COOKIE = "pas_quoted";

/** Matches the API's REFRESH_TOKEN_EXPIRE_DAYS (30 days). */
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;
/**
 * The access cookie expires slightly before the token inside it, so the
 * browser never presents a token the API has just stopped accepting.
 */
const ACCESS_EXPIRY_MARGIN = 15;

const baseOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export const accessCookieOptions = (expiresIn: number) => ({
  ...baseOptions,
  maxAge: Math.max(Math.floor(expiresIn) - ACCESS_EXPIRY_MARGIN, 1),
});

/** Sliding: the proxy re-issues it on every visit to the dashboard. */
export const customerCookieOptions = (maxAgeSeconds: number) => ({
  ...baseOptions,
  maxAge: Math.max(Math.floor(maxAgeSeconds), 60),
});

export const quotedCookieOptions = () => ({
  httpOnly: false,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
});

/** Scoped to one profile's address, so it never reaches any other page. */
export const previewCookieOptions = (installerSlug: string) => ({
  ...baseOptions,
  path: `/uk/installer/${installerSlug}/`,
  maxAge: PREVIEW_MAX_AGE,
});

export const refreshCookieOptions = () => ({
  ...baseOptions,
  maxAge: REFRESH_MAX_AGE,
});

/**
 * Open-redirect guard for `?next=`. Accepts only a same-site relative path:
 * one leading slash, no scheme, no protocol-relative or backslash tricks.
 */
export function safeNextPath(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 512) return undefined;
  if (!value.startsWith("/") || value.startsWith("//")) return undefined;
  // Backslashes and control characters are normalised to "/" or dropped by
  // browsers, which can turn "/\evil.example" into "//evil.example".
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (char === "\\" || code < 0x20 || code === 0x7f) return undefined;
  }
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return undefined;
    return `${url.pathname}${url.search}`;
  } catch {
    return undefined;
  }
}
