import { site } from "@/lib/site";
import type { Dict } from "@/lib/i18n";
import { Apple } from "./Icons";

/**
 * The calls to action: try free (or download) + Buy with the price once there is a checkout link.
 */
export function GetButtons({ t, tone = "light", className = "" }: { t: Dict; tone?: "light" | "dark"; className?: string }) {
  const primary = tone === "dark" ? "pill-dark" : "pill-light";
  const secondary = tone === "dark" ? "pill-soft" : "pill-ghost";
  const downloadLabel = site.trialDays > 0 ? t.hero.tryFree.replace("{n}", String(site.trialDays)) : t.hero.download;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      <a href={site.download} className={`pill ${primary}`} data-event="download">
        <Apple width={15} height={18} className="-mt-0.5" />
        {downloadLabel}
      </a>
      {site.checkout ? (
        <a href={site.checkout} className={`pill ${secondary} !py-2 !pr-2`} data-event="buy">
          {t.hero.buy}
          <span className={`rounded-full px-2.5 py-1 text-sm ${tone === "dark" ? "bg-ink text-white" : "bg-white text-ink"}`}>{site.price}</span>
        </a>
      ) : null}
    </div>
  );
}

/** The small line under the buttons: the payment terms. */
export function priceNote(t: Dict) {
  return t.hero.paidNote;
}
