import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  InstallerPageView,
  installerMetadata,
} from "@/components/profile/installer-page";
import { PendingApprovalBanner } from "@/components/profile/pending-approval-banner";
import { api } from "@/lib/api";

/*
 * An installer profile for the people allowed to see it before it is public: the
 * installer who owns it and the team. Nobody opens this address themselves. The proxy
 * (`src/proxy.ts`) serves it at the profile's own address (/uk/installer/<slug>/) when the
 * request carries a preview link's token, and passes the token in a header it controls.
 *
 * Rendered for each request and never cached or indexed. A profile that is not approved
 * is shown only to a valid token made for that very profile; anything else is a 404,
 * exactly as the public address answers. Once the profile is approved it is no longer a
 * preview: the notice goes and the profile is the public one.
 */
export const dynamic = "force-dynamic";

/** Set by the proxy only. A request that did not come through it has none. */
const TOKEN_HEADER = "x-installer-preview";

type Props = PageProps<"/uk/installer-preview/[slug]">;

async function load({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const token = (await headers()).get(TOKEN_HEADER);
  if (!token) notFound();
  const installer = await api.installerPreview(slug, token);
  if (!installer) notFound();
  return installer;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  // Never indexed: the real, public address is the only one search engines should know.
  return installerMetadata(await load(props), false);
}

export default async function InstallerPreviewPage(props: Props) {
  const installer = await load(props);
  return (
    <InstallerPageView
      installer={installer}
      notice={installer.preview ? <PendingApprovalBanner /> : undefined}
    />
  );
}
