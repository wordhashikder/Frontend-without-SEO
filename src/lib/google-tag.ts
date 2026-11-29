import { gtmContainerId, measuredLocation } from "@/lib/analytics";

/**
 * Google Tag Manager plumbing: the dataLayer, Google Consent Mode v2 and the
 * events the site sends. Everything else (Google Analytics 4, Google Ads, their
 * triggers) is configured inside the GTM container, not here.
 *
 * Consent Mode v2 is "advanced": GTM loads on public pages straight away with all
 * four signals denied, so Google's tags set no cookies and send only cookieless
 * signals until the visitor chooses. The banner then updates the signals (see
 * components/consent/consent-manager.ts), and the choice is restored on every visit.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Revision of the cookie choice (see cookie-consent-config.ts). A stored choice
 * made under another revision is not valid: the visitor is asked again.
 */
export const CONSENT_REVISION = 2;

/**
 * Runs in the page head before anything else (see the root layout), so consent is
 * denied before GTM or any Google tag can execute. A returning visitor's stored
 * choice (the `cc_cookie` the banner writes, same revision only) is applied in the
 * same script, so even the first tag to fire already sees it. `wait_for_update`
 * still gives the banner 500 ms to confirm it. Static text only: nothing from the
 * environment or the visitor goes into it.
 */
export const CONSENT_DEFAULT_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("consent","default",{ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",wait_for_update:500});(function(){try{var m=document.cookie.match(/(?:^|; )cc_cookie=([^;]*)/);if(!m)return;var c=JSON.parse(decodeURIComponent(m[1]));if(c.revision!==${CONSENT_REVISION}||!Array.isArray(c.categories))return;var a=c.categories.indexOf("analytics")>-1?"granted":"denied",d=c.categories.indexOf("advertising")>-1?"granted":"denied";gtag("consent","update",{analytics_storage:a,ad_storage:d,ad_user_data:d,ad_personalization:d})}catch(e){}})();`;

/**
 * The GTM container snippet. `containerId` is validated (`GTM-` plus letters and
 * digits) in lib/analytics.ts and JSON-encoded here, so it cannot break out of
 * the string. It is the standard Google bootstrap: the `gtm.start` / `gtm.js`
 * event is what lets page-view and consent triggers fire.
 */
export function gtmSnippet(containerId: string) {
  return `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i;f.parentNode.insertBefore(j,f);})(window,document,"script","dataLayer",${JSON.stringify(containerId)});`;
}

/** Pushes one event (or variable) onto the dataLayer. */
export function pushToDataLayer(entry: Record<string, unknown>) {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(entry);
}

/** gtag.js and Consent Mode read the queue as Arguments objects, so `arguments` is required. */
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // biome-ignore lint/complexity/noArguments: Consent Mode commands must be Arguments objects
  window.dataLayer.push(arguments);
}

export type GoogleConsentChoice = {
  /** Analytics cookies: `analytics_storage`. */
  analytics: boolean;
  /** Advertising cookies: `ad_storage`, `ad_user_data` and `ad_personalization`. */
  advertising: boolean;
};

/** Tells Google's tags what the visitor chose. Withdrawal is the same call with `false`. */
export function updateGoogleConsent({
  analytics,
  advertising,
}: GoogleConsentChoice) {
  const grant = (allowed: boolean) => (allowed ? "granted" : "denied");
  gtag("consent", "update", {
    analytics_storage: grant(analytics),
    ad_storage: grant(advertising),
    ad_user_data: grant(advertising),
    ad_personalization: grant(advertising),
  });
}

/** What the site tells GTM about a page. The address has no query except campaign tags. */
export function trackVirtualPageView() {
  pushToDataLayer({
    event: "virtual_page_view",
    page_location: measuredLocation(window.location),
    page_path: window.location.pathname,
    page_title: document.title,
  });
}

/** Name of the form in the `generate_lead` event: the EV charger quote request. */
export const QUOTE_FORM_NAME = "ev_charger_quote";

/**
 * Reports one successful EV charger quote request. Call it only once the API has
 * accepted the request, never on click or on failure. The event carries no
 * personal data (no name, email, phone, postcode or reference), and a request
 * is reported once per tab even if the screen is shown again.
 */
export function trackQuoteLead(reference: string) {
  if (!gtmContainerId) return;
  const key = `pas:lead:${reference}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Storage is blocked: the caller's own once-only guard still applies.
  }
  pushToDataLayer({ event: "generate_lead", form_name: QUOTE_FORM_NAME });
}
