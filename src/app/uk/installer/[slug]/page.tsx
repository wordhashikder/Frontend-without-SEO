import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  InstallerPageView,
  installerMetadata,
} from "@/components/profile/installer-page";
import { api } from "@/lib/api";

// Rendered on first request, then cached and refreshed every 5 minutes (ISR).
// Nothing is fetched at build time: the API is not reachable during image builds.
export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = PageProps<"/uk/installer/[slug]">;

/**
 * The installer for this profile URL. The slug alone identifies the installer:
 * no location or service is part of the address, so there is exactly one
 * profile URL however many towns the installer covers.
 *
 * Only approved installers exist here. The owner and the team see a profile that
 * is waiting for approval at this same address through the proxy (see
 * `src/proxy.ts`), which hands those requests to the private preview route.
 */
async function loadInstaller({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const installer = await api.installer(slug);
  if (!installer) notFound();
  return installer;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return installerMetadata(await loadInstaller(props));
}

export default async function InstallerPage(props: Props) {
  return <InstallerPageView installer={await loadInstaller(props)} />;
}
