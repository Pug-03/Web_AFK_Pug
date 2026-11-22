import { site } from "@/lib/site";
import type { Dict } from "@/lib/i18n";
import { Apple, Github, Heart } from "./Icons";

/** Download for Mac + Support (or Star on GitHub when no checkout link is configured). */
export function GetButtons({ t, tone = "light", className = "" }: { t: Dict; tone?: "light" | "dark"; className?: string }) {
  const primary = tone === "dark" ? "pill-dark" : "pill-light";
  const secondary = tone === "dark" ? "pill-soft" : "pill-ghost";
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      <a href={site.download} className={`pill ${primary}`} data-event="download">
        <Apple width={15} height={18} className="-mt-0.5" />
        {t.hero.download}
      </a>
      {site.supportUrl ? (
        <a href={site.supportUrl} className={`pill ${secondary} !py-2 !pr-2`} target="_blank" rel="noopener">
          <Heart width={15} height={15} className="text-warn" />
          {t.hero.support}
          <span className={`rounded-full px-2.5 py-1 text-sm ${tone === "dark" ? "bg-ink text-white" : "bg-white text-ink"}`}>{site.supportPrice}</span>
        </a>
      ) : (
        <a href={site.repo} className={`pill ${secondary}`} target="_blank" rel="noopener">
          <Github width={16} height={16} />
          {t.hero.star}
        </a>
      )}
    </div>
  );
}
