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
  /**
   * Checkout page for the paid app (Lemon Squeezy...). While it is empty the site stays as it is
   * today: a free download and Star on GitHub, with no price anywhere.
   */
  checkout: process.env.NEXT_PUBLIC_CHECKOUT_URL || "",
  price: process.env.NEXT_PUBLIC_PRICE || "$9.99",
  /** Days of free trial in the app. 0: no trial, the download button says Download. */
  trialDays: Number(process.env.NEXT_PUBLIC_TRIAL_DAYS ?? 7),
  /** "1" once releases are signed with a Developer ID and notarized: hides the Open Anyway steps. */
  signed: process.env.NEXT_PUBLIC_SIGNED === "1",
  minimumMacOS: "14",
};
