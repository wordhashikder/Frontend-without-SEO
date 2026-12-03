import { ChevronRight, House, Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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

/** Shared look of the two big pill buttons. */
const pill =
  "inline-flex items-center justify-center gap-[0.55em] whitespace-nowrap rounded-full border-2 font-semibold " +
  "h-14 px-6 text-base transition-colors duration-150 " +
  "lg:h-[calc(var(--u)*5)] lg:min-w-[calc(var(--u)*19.5)] lg:px-[calc(var(--u)*1.6)] lg:text-[max(0.9375rem,calc(var(--u)*1.45))]";

/**
 * Shown for any address that does not exist (the server answers 404).
 *
 * The page fills the whole area between the header and the footer. On large
 * screens the road scene is the full-width backdrop, pinned to the right, and
 * the words sit on its empty left side; every size on the left is measured in
 * `--u` (1% of the width, or of the height when the window is very wide) so the
 * proportions stay those of the approved design. Below `lg` the words come
 * first and the scene follows underneath. The words and buttons are real text,
 * so they stay sharp and readable by screen readers; only the scene is a picture.
 */
export default function NotFound() {
  return (
    <section
      className={
        "relative isolate overflow-hidden bg-white text-[#00206a] " +
        "lg:grid lg:h-[max(calc(100svh-72px),34rem)] " +
        "lg:[--u:min(1vw,calc(max(100svh-72px,34rem)*0.0186),20px)]"
      }
    >
      <div className="px-5 pt-10 pb-2 sm:px-10 sm:pt-14 lg:z-10 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:justify-center lg:py-0 lg:pr-0 lg:pl-[calc(var(--u)*4.7)]">
        <h1 className="text-[clamp(3.5rem,15vw,6.5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] lg:text-[calc(var(--u)*6.3)] lg:leading-[1.04]">
          <span className="relative inline-block text-[#00206a]">
            Oops!
            <Sparks className="absolute -top-[0.1em] -right-[0.6em] h-[0.62em] w-[0.5em] text-[#00a61f]" />
          </span>
          <span className="block text-[#00a61f]">Wrong turn.</span>
          <span className="sr-only"> Error 404: page not found.</span>
        </h1>
        <p className="mt-6 text-lg font-semibold sm:text-xl lg:mt-[calc(var(--u)*2.2)] lg:text-[calc(var(--u)*1.85)]">
          Looks like this page has driven off the map.
        </p>
        <div
          aria-hidden
          className="mt-5 h-0.5 w-12 rounded-full bg-[#00a61f] lg:mt-[calc(var(--u)*1.7)] lg:w-[calc(var(--u)*4.6)]"
        />
        <p className="mt-5 max-w-md text-lg leading-snug sm:text-xl lg:mt-[calc(var(--u)*1.7)] lg:max-w-none lg:text-[calc(var(--u)*1.85)] lg:leading-[1.35]">
          The page you&rsquo;re after isn&rsquo;t here &mdash;
          <br className="hidden sm:inline lg:inline" /> but your{" "}
          <span className="text-[#00a61f]">EV journey</span> is still on track.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 lg:mt-[calc(var(--u)*2.6)] lg:gap-[calc(var(--u)*1.1)]">
          <Link
            href={routes.home}
            className={`${pill} border-[#00a61f] bg-[#00a61f] text-white hover:border-[#008f1a] hover:bg-[#008f1a]`}
          >
            <House aria-hidden className="size-[1.35em]" strokeWidth={2.25} />
            Back to Home
            <ChevronRight
              aria-hidden
              className="size-[1.1em]"
              strokeWidth={2.5}
            />
          </Link>
          <Link
            href={routes.search}
            className={`${pill} border-[#00206a] bg-white text-[#00206a] hover:bg-[#eef3ff]`}
          >
            <Search aria-hidden className="size-[1.25em]" strokeWidth={2.5} />
            Find an Installer
            <ChevronRight
              aria-hidden
              className="size-[1.1em]"
              strokeWidth={2.5}
            />
          </Link>
        </div>
      </div>

      <div className="relative mt-4 aspect-[6/5] w-full sm:aspect-[16/9] lg:z-0 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:h-full lg:aspect-auto">
        <Image
          src="/images/illustrations/not-found.webp"
          alt="A white electric car on a winding road, looking up at a green road sign that reads 404 Not Found, next to a charging point"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right lg:object-contain"
        />
      </div>
    </section>
  );
}
