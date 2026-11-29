import type { CookieConsentConfig } from "vanilla-cookieconsent";
import { CONSENT_REVISION, type GoogleConsentChoice } from "@/lib/google-tag";

/**
 * Wording and behaviour of the cookie banner. Styling is in cookie-consent.css.
 *
 * - Accept, Customize and Reject are all on the first screen, one click each,
 *   and the close (X) button also rejects, so declining is as easy as accepting.
 * - Raise `revision` whenever a new kind of cookie is added: everyone is asked
 *   again. Advertising cookies (Google Ads, through Google Tag Manager) exist only
 *   where a GTM container is configured, so that is when the Advertising choice
 *   appears and revision 2 applies.
 */
export function consentConfig(
  onChoice: (choice: GoogleConsentChoice) => void,
  { advertising }: { advertising: boolean },
): CookieConsentConfig {
  const choice = (categories: string[]) => ({
    analytics: categories.includes("analytics"),
    advertising: advertising && categories.includes("advertising"),
  });
  return {
    autoShow: false,
    revision: advertising ? CONSENT_REVISION : 1,
    guiOptions: {
      consentModal: {
        layout: "box wide",
        position: "bottom left",
        equalWeightButtons: false,
        flipButtons: false,
      },
      preferencesModal: {
        layout: "box",
        equalWeightButtons: true,
        flipButtons: false,
      },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      analytics: {},
      ...(advertising ? { advertising: {} } : {}),
    },
    onConsent: ({ cookie }) => onChoice(choice(cookie.categories)),
    onChange: ({ cookie }) => onChoice(choice(cookie.categories)),
    language: {
      default: "en",
      translations: {
        en: {
          consentModal: {
            label: "Cookie consent",
            title: "We value your privacy",
            description: `We use essential cookies to keep <strong>PickASparky</strong> working. With your permission we would also use analytics cookies to see how the site is used and make it better${advertising ? ", and advertising cookies to measure how well our adverts work" : ""}. No optional cookies are set until you choose.<a href="/cookie-policy" class="cc__policy">Learn more about our cookie policy</a>`,
            acceptAllBtn: "Accept All Cookies",
            acceptNecessaryBtn: "Reject Non-Essential",
            showPreferencesBtn: "Customize Preferences",
            closeIconLabel: "Reject non-essential cookies and close",
          },
          preferencesModal: {
            title: "Cookie preferences",
            acceptAllBtn: "Accept All Cookies",
            acceptNecessaryBtn: "Reject Non-Essential",
            savePreferencesBtn: "Save My Choices",
            closeIconLabel: "Close",
            sections: [
              {
                title: "Your choices",
                description:
                  'Choose which cookies we may use. You can change your mind at any time from "Cookie settings" in the footer. More detail is in our <a href="/cookie-policy" class="cc__link">Cookie Policy</a>.',
              },
              {
                title: "Strictly necessary cookies",
                description:
                  "These keep you signed in, protect the site and remember your cookie choice. The site cannot work without them, so they are always on.",
                linkedCategory: "necessary",
              },
              {
                title: "Analytics cookies",
                description:
                  "Google Analytics helps us understand which pages are visited and how people find us, so we can improve the service. We use it only to measure the site, never for advertising.",
                linkedCategory: "analytics",
                cookieTable: {
                  headers: {
                    name: "Cookie",
                    duration: "Duration",
                    description: "Purpose",
                  },
                  body: [
                    {
                      name: "_ga",
                      duration: "2 years",
                      description: "Tells one visitor from another.",
                    },
                    {
                      name: "_ga_*",
                      duration: "2 years",
                      description: "Keeps track of a visit.",
                    },
                  ],
                },
              },
              ...(advertising
                ? [
                    {
                      title: "Advertising cookies",
                      description:
                        "Google Ads uses these to tell us whether an advert led to a quote request, so we can measure and improve our advertising. They are set only if you accept.",
                      linkedCategory: "advertising",
                      cookieTable: {
                        headers: {
                          name: "Cookie",
                          duration: "Duration",
                          description: "Purpose",
                        },
                        body: [
                          {
                            name: "_gcl_*",
                            duration: "Up to 90 days",
                            description:
                              "Links an advert click to a later quote request.",
                          },
                        ],
                      },
                    },
                  ]
                : []),
            ],
          },
        },
      },
    },
  };
}
