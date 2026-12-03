"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { isTrackedPath } from "@/lib/analytics";
import {
  gtmSnippet,
  markPrivatePage,
  trackVirtualPageView,
} from "@/lib/google-tag";

/**
 * Google Tag Manager for every public page (existing and future ones: it is
 * mounted once in the root layout). Consent is already "denied" by then, set by the
 * script the layout puts in the head (CONSENT_DEFAULT_SCRIPT), and the cookie
 * banner updates it (see lib/google-tag.ts).
 *
 * - Like the old Google Analytics tag, it is never loaded on private pages
 *   (account, one-time links, messages): their addresses can carry tokens. A visit
 *   that starts on a private page loads nothing until a public page is opened.
 * - Page views are reported by hand as `virtual_page_view` events, once per
 *   navigation, with a cleaned address (campaign tags only, so the postcode in a
 *   search or quote link never reaches Google), the page's own title and the
 *   previous page of the site as `page_referrer` (see lib/google-tag.ts). Private
 *   pages send nothing. In GTM, trigger the Google Analytics 4 page view on that
 *   custom event and map `page_location`, `page_title` and `page_referrer`.
 */
export function GoogleTagManager({ containerId }: { containerId: string }) {
  const pathname = usePathname();
  const tracked = isTrackedPath(pathname);
  const [started, setStarted] = useState(false);
  if (tracked && !started) setStarted(true);

  // One event per page, even when React runs this effect twice in development.
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (tracked) trackVirtualPageView();
    else markPrivatePage();
  }, [pathname, tracked]);

  if (!started) return null;
  return (
    <Script id="google-tag-manager" strategy="afterInteractive">
      {gtmSnippet(containerId)}
    </Script>
  );
}
