import { type NextRequest, NextResponse } from "next/server";
import { publicUrl } from "@/lib/public-url";
import {
  ACCESS_COOKIE,
  accessCookieOptions,
  CUSTOMER_COOKIE,
  customerCookieOptions,
  PREVIEW_COOKIE,
  previewCookieOptions,
  REFRESH_COOKIE,
  refreshCookieOptions,
} from "@/lib/session-cookies";
import { routes } from "@/lib/site";

/*
 * Keeps an installer signed in. The access token lasts minutes and the
 * refresh token weeks, and a page render cannot write cookies, so the token
 * pair is rotated here, before the account route runs.
 *
 * This is an optimistic gate only. The account page and every Server Action
 * verify the session with the API themselves.
 */

const API_URL = (process.env.API_URL ?? "http://localhost:8000").replace(
  /\/$/,
  "",
);

type Tokens = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};
/** `rejected`: the API refused the token. `unavailable`: the API is down. */
type RefreshResult = Tokens | "rejected" | "unavailable";

async function requestRefresh(refreshToken: string): Promise<RefreshResult> {
  try {
    const response = await fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if ([400, 401, 403, 422].includes(response.status)) return "rejected";
    if (!response.ok) return "unavailable";
    const body = (await response.json()) as Partial<Tokens> | null;
    if (
      typeof body?.access_token !== "string" ||
      typeof body.refresh_token !== "string" ||
      typeof body.expires_in !== "number"
    ) {
      return "unavailable";
    }
    return {
      access_token: body.access_token,
      refresh_token: body.refresh_token,
      expires_in: body.expires_in,
    };
  } catch {
    return "unavailable";
  }
}

/*
 * Refresh tokens are single-use: presenting one twice makes the API revoke
 * the whole session. Two requests arriving together (two tabs, a double
 * click) therefore share one refresh call, and its result is kept for a few
 * seconds until the browser has stored the new cookies.
 */
const recentRefreshes = new Map<string, Promise<RefreshResult>>();
const REFRESH_GRACE_MS = 10_000;

function refreshOnce(refreshToken: string) {
  let pending = recentRefreshes.get(refreshToken);
  if (!pending) {
    pending = requestRefresh(refreshToken);
    recentRefreshes.set(refreshToken, pending);
    const forget = () => recentRefreshes.delete(refreshToken);
    pending.then((result) => {
      // An outage is not worth remembering: let the next request try again.
      if (result === "unavailable") forget();
      else setTimeout(forget, REFRESH_GRACE_MS).unref?.();
    });
  }
  return pending;
}

function redirectToLogin(request: NextRequest) {
  const login = publicUrl(routes.login, request);
  login.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return NextResponse.redirect(login);
}

/** The customer dashboard: keep the session sliding while it is being used. */
const CUSTOMER_IDLE_SECONDS = 60 * 60 * 24 * 30;

function keepCustomerSession(request: NextRequest) {
  const response = NextResponse.next();
  const token = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (token && request.method === "GET") {
    response.cookies.set(
      CUSTOMER_COOKIE,
      token,
      customerCookieOptions(CUSTOMER_IDLE_SECONDS),
    );
  }
  // The address of this area can carry private tokens: no referrers, no caching.
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/*
 * An installer profile that is waiting for approval has no public page (the address is a
 * 404 to everyone), but its owner and the team can see it at that same address through a
 * preview link from the Dashboard: `/uk/installer/<slug>/?preview=<token>`.
 *
 * The link's token is moved into a cookie that belongs to that one address, and the
 * browser is sent to the plain address. From then on, a request carrying the cookie is
 * served by the private preview route (never cached, never indexed). Every other
 * request, which is nearly all of them, passes straight through to the cached public page.
 */
const PROFILE_PATH = /^\/uk\/installer\/([a-z0-9-]+)\/?$/;
const PREVIEW_ROUTE_HEADER = "x-installer-preview";

function keepPrivate(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

function handleProfile(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const slug = PROFILE_PATH.exec(pathname)?.[1];
  if (!slug) return NextResponse.next();

  const incoming = searchParams.get("preview");
  if (incoming) {
    const rest = new URLSearchParams(searchParams);
    rest.delete("preview");
    const query = rest.size > 0 ? `?${rest}` : "";
    const response = keepPrivate(
      NextResponse.redirect(publicUrl(`${pathname}${query}`, request), 303),
    );
    response.cookies.set(PREVIEW_COOKIE, incoming, previewCookieOptions(slug));
    return response;
  }

  const token = request.cookies.get(PREVIEW_COOKIE)?.value;
  if (!token) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set(PREVIEW_ROUTE_HEADER, token);
  const target = request.nextUrl.clone();
  target.pathname = `/uk/installer-preview/${slug}/`;
  return keepPrivate(NextResponse.rewrite(target, { request: { headers } }));
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/uk/installer/")) {
    return handleProfile(request);
  }
  if (request.nextUrl.pathname.startsWith("/uk/my-quotes")) {
    return keepCustomerSession(request);
  }
  if (request.cookies.get(ACCESS_COOKIE)?.value) return NextResponse.next();

  // Server Actions post to this route. They are never redirected from here:
  // each action checks the session and answers with its own redirect.
  const isPageRequest = request.method === "GET" || request.method === "HEAD";
  const signedOut = () =>
    isPageRequest ? redirectToLogin(request) : NextResponse.next();

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return signedOut();

  const result = await refreshOnce(refreshToken);

  // API unreachable: keep the session and let the route report the problem.
  if (result === "unavailable") return NextResponse.next();

  if (result === "rejected") {
    const response = signedOut();
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  // Forward the new tokens to the route on the request, and store them in
  // the browser on the response.
  request.cookies.set(ACCESS_COOKIE, result.access_token);
  request.cookies.set(REFRESH_COOKIE, result.refresh_token);
  const response = NextResponse.next({
    request: { headers: new Headers(request.headers) },
  });
  response.cookies.set(
    ACCESS_COOKIE,
    result.access_token,
    accessCookieOptions(result.expires_in),
  );
  response.cookies.set(
    REFRESH_COOKIE,
    result.refresh_token,
    refreshCookieOptions(),
  );
  return response;
}

export const config = {
  matcher: [
    "/installer/account/:path*",
    "/installer/dashboard/:path*",
    "/uk/my-quotes/:path*",
    "/uk/installer/:slug",
  ],
};
