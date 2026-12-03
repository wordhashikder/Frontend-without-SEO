import { ChevronRight, House, Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/layout";
import { routes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** Three short strokes beside "Oops!", drawn in the green of the artwork. */
function Sparks({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    >
      <path d="M6 12 L14 3" />
      <path d="M22 20 L36 14" />
      <path d="M20 40 L34 40" />
    </svg>
  );
}

/** Shared look of the two pill buttons. */
const pill =
  "inline-flex items-center justify-center gap-[0.55em] whitespace-nowrap rounded-full border-2 font-semibold " +
  "h-12 px-6 text-[15px] transition-colors duration-150 " +
  "lg:h-[calc(var(--u)*4.4)] lg:min-w-[calc(var(--u)*16)] lg:px-[calc(var(--u)*1.4)] lg:text-[max(0.875rem,calc(var(--u)*1.3))]";

/**
 * Shown for any address that does not exist (the server answers 404).
 *
 * The page fills the area between the header and the footer. On large screens
 * the words line up with the logo in the header and the road scene floats on
 * the right with soft edges, centred in the space; every size is measured in
 * `--u` (about 1% of the width, capped, and tied to the height on short
 * windows) so the proportions hold from a laptop to a large monitor. Below `lg`
 * the words come first and the scene follows underneath. The words and buttons
 * are real text, so they stay sharp and readable by screen readers; only the
 * scene is a picture.
 */
export default function NotFound() {
  return (
    <section
      className={
        "relative isolate overflow-hidden bg-white text-[#00206a] " +
        "lg:flex lg:h-[max(calc(100svh-72px),32rem)] lg:items-center " +
        "lg:[--u:min(1vw,calc(max(100svh-72px,32rem)*0.0175),15px)]"
      }
    >
      <Container
        size="narrow"
        className="pt-10 pb-2 sm:pt-14 lg:relative lg:z-10 lg:py-0"
      >
        <h1 className="text-[clamp(3rem,13.5vw,5.5rem)] leading-[1.05] font-bold tracking-[-0.025em] lg:text-[calc(var(--u)*5.6)]">
          <span className="relative inline-block text-[#00206a]">
            Oops!
            <Sparks className="absolute -top-[0.1em] -right-[0.6em] h-[0.62em] w-[0.5em] text-[#00a61f]" />
          </span>
          <span className="block text-[#00a61f]">Wrong turn.</span>
          <span className="sr-only"> Error 404: page not found.</span>
        </h1>
        <p className="mt-5 text-lg font-medium sm:text-xl lg:mt-[calc(var(--u)*2)] lg:text-[calc(var(--u)*1.6)]">
          Looks like this page has driven off the map.
        </p>
        <div
          aria-hidden
          className="mt-5 h-0.5 w-12 rounded-full bg-[#00a61f] lg:mt-[calc(var(--u)*1.6)] lg:w-[calc(var(--u)*3.6)]"
        />
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#00206a]/80 sm:text-lg lg:mt-[calc(var(--u)*1.6)] lg:max-w-none lg:text-[calc(var(--u)*1.4)] lg:leading-[1.6]">
          The page you&rsquo;re after isn&rsquo;t here &mdash;
          <br className="hidden sm:inline" /> but your{" "}
          <span className="font-medium text-[#00a61f]">EV journey</span> is
          still on track.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 lg:mt-[calc(var(--u)*2.6)] lg:gap-[calc(var(--u)*1)]">
          <Link
            href={routes.home}
            className={`${pill} border-[#00a61f] bg-[#00a61f] text-white hover:border-[#008f1a] hover:bg-[#008f1a]`}
          >
            <House aria-hidden className="size-[1.25em]" strokeWidth={2} />
            Back to Home
            <ChevronRight
              aria-hidden
              className="size-[1.1em]"
              strokeWidth={2.25}
            />
          </Link>
          <Link
            href={routes.search}
            className={`${pill} border-[#00206a] bg-white text-[#00206a] hover:bg-[#eef3ff]`}
          >
            <Search aria-hidden className="size-[1.15em]" strokeWidth={2.25} />
            Find an Installer
            <ChevronRight
              aria-hidden
              className="size-[1.1em]"
              strokeWidth={2.25}
            />
          </Link>
        </div>
      </Container>

      <div className="mx-auto mt-4 w-full max-w-[34rem] px-5 sm:mt-6 lg:absolute lg:inset-y-0 lg:right-[max(1.5rem,calc(50vw-46rem))] lg:z-0 lg:mt-0 lg:flex lg:w-[min(50vw,46rem)] lg:max-w-none lg:items-center lg:justify-center lg:px-0">
        <Image
          src="/images/illustrations/not-found.webp"
          alt="A white electric car on a winding road, looking up at a green road sign that reads 404 Not Found, next to a charging point"
          width={861}
          height={720}
          priority
          sizes="(min-width: 1024px) 736px, 100vw"
          className="h-auto w-full lg:max-h-[92%] lg:w-auto lg:max-w-full"
        />
      </div>
    </section>
  );
}
