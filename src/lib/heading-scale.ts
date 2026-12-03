/*
 * One heading scale for every piece of Markdown text on the site: blog posts,
 * Pages made in the Dashboard, town page text, closing sections and the legal
 * pages. A level always looks the same wherever it appears, and each level is
 * visibly larger than the one below it. Spacing around a heading stays with
 * the area that renders it, because a long article needs more room than a
 * short box of text.
 *
 * The page title (h1) is not part of this scale; it is set by each page.
 */
export const headingScale = {
  /** `#` and `##` in the Dashboard editors (H2). */
  h2: "text-xl font-bold leading-snug text-ink sm:text-2xl",
  /** `###` (H3). */
  h3: "text-lg font-bold leading-snug text-ink sm:text-xl",
  /** `####` (H4); the Dashboard editors do not offer it, but pasted text may use it. */
  h4: "text-base font-bold leading-snug text-ink sm:text-lg",
} as const;
