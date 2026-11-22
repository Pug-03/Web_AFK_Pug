// Plain constants, safe to import from client components.
// The current version comes from the changelog (server side): see lib/changelog.ts.

export const REPO = "https://github.com/Pug-03/AFK_Pug";

export const site = {
  name: "AFK Pug",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://afkpug.app",
  repo: REPO,
  releases: `${REPO}/releases/latest`,
  /**
   * The zip attached to every GitHub release by `scripts/build.sh --zip`.
   * Set NEXT_PUBLIC_DOWNLOAD_URL to host the zip somewhere else (needed while the repo is private).
   */
  download: process.env.NEXT_PUBLIC_DOWNLOAD_URL || `${REPO}/releases/latest/download/AFK-Pug.zip`,
  issues: `${REPO}/issues`,
  /**
   * Optional checkout or tip page (Lemon Squeezy, Gumroad, Stripe Payment Link, Ko-fi...).
   * When it isn't set, the site shows "Star on GitHub" in place of a price.
   */
  supportUrl: process.env.NEXT_PUBLIC_SUPPORT_URL || "",
  /** Shown on the support button, e.g. "$5". Only used when supportUrl is set. */
  supportPrice: process.env.NEXT_PUBLIC_SUPPORT_PRICE || "$5",
  minimumMacOS: "14",
};
