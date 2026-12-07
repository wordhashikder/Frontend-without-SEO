import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LocationsDirectory } from "@/components/layout/locations-directory";
import { InstallerProfile } from "@/components/profile/installer-profile";
import { api } from "@/lib/api";
import { areaLinks } from "@/lib/area-links";
import { pageMetadata } from "@/lib/seo";
import { installerPath } from "@/lib/site";
import type { InstallerDetail } from "@/lib/types";

/*
 * The installer profile page, shared by the public (cached) route and the
 * private preview route, so a profile looks exactly the same in both.
 */

/** Longest candidate that fits; search results truncate beyond these lengths. */
const fit = (candidates: string[], max: number) =>
  candidates.find((text) => text.length <= max) ?? candidates.at(-1) ?? "";

export function installerMetadata(
  installer: InstallerDetail,
  index = true,
): Metadata {
  const { business_name: name, town } = installer;
  const path = installerPath(installer.slug);
  // Only promise what the page shows: accreditations depend on the installer's plan.
  const check = `${installer.review_count > 0 ? "Read reviews, check" : "Check"} ${
    installer.accreditations.length > 0 ? "accreditations" : "services"
  }`;
  const intro = `${name} is ${
    installer.verified ? "a verified" : "an"
  } EV charger installer covering ${town}`;

  const fullTitle = `${name}: EV Charger Installer in ${town}`;
  // The brand suffix (" | PickASparky", 14 characters) is added to `title`, so it must fit
  // in 46. When only a shorter title fits but the full one is still under 60 characters
  // without the suffix, keep the town (what people search for) and drop the suffix instead.
  const shortTitle = fit(
    [fullTitle, `${name}: EV Charger Installer`, name],
    46,
  );
  const standalone = shortTitle !== fullTitle && fullTitle.length <= 60;
  const title = standalone ? fullTitle : shortTitle;

  const metadata = pageMetadata({
    title,
    standalone,
    description: fit(
      [
        `${intro} and nearby areas. ${check} and areas covered, then request a free, no-obligation quote.`,
        `${intro} and nearby areas. ${check} and areas covered, then request a free quote.`,
        `${intro}. ${check} and areas covered, then request a free quote.`,
        `${intro}. ${check} and request a free quote.`,
        `${intro}. Request a free quote.`,
      ],
      160,
    ),
    path,
    index,
  });

  const photo = installer.photos[0];
  return photo
    ? {
        ...metadata,
        openGraph: {
          ...metadata.openGraph,
          images: [{ url: photo.url, alt: photo.alt ?? name }],
        },
      }
    : metadata;
}

/** The profile with everything around it. `notice` is shown above the page. */
export async function InstallerPageView({
  installer,
  notice,
}: {
  installer: InstallerDetail;
  notice?: ReactNode;
}) {
  const [location, reviews, similar, locations, schemes] = await Promise.all([
    // Only for the breadcrumb label; an outage here must not take the page down.
    api.location(installer.location_slug).catch(() => null),
    api.installerReviews(installer.slug, 1, 6),
    api.similarInstallers(installer.slug, 4),
    // The published town pages, so each area can link to its page (none if the API is down).
    api.locations(),
    // Names, badges and text for the accreditation cards (none if the API is down).
    api.accreditationSchemes(),
  ]);

  return (
    <>
      {notice}
      <InstallerProfile
        installer={installer}
        locationName={location?.name ?? installer.town}
        reviews={reviews?.items ?? []}
        similar={similar}
        areaLinks={areaLinks(installer.areas_covered, locations)}
        schemes={schemes}
      />
      <LocationsDirectory />
    </>
  );
}
