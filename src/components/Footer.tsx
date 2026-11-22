import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Heart } from "./Icons";

export function Footer({ t }: { t: Dict }) {
  const l = t.footer.links;
  const links = [
    { href: `${t.base}/download/`, label: l.download },
    { href: `${t.base}/changelog/`, label: l.changelog },
    { href: `${t.base}/privacy/`, label: l.privacy },
    { href: `${t.base}/support/`, label: l.support },
  ];
  return (
    <footer className="relative overflow-hidden bg-paper pt-16 text-ink">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-6 text-center">
        <div className="h-px w-full max-w-sm bg-black/10" />
        <Heart width={14} height={14} className="text-warn" />
        <p className="max-w-md text-[15px] leading-relaxed text-black/55">{t.footer.thanks}</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {links.map((x) => (
            <li key={x.href}>
              <Link href={x.href} className="pill pill-soft !px-3.5 !py-1.5 !text-[13px]">
                {x.label}
              </Link>
            </li>
          ))}
          <li>
            <a href={site.repo} className="pill pill-soft !px-3.5 !py-1.5 !text-[13px]" target="_blank" rel="noopener">
              {l.github}
            </a>
          </li>
        </ul>
        <p className="text-xs text-black/40">
          © 2026 AFK Pug · {t.footer.rights}
        </p>
      </div>
      <div aria-hidden="true" className="wordmark pointer-events-none mt-6 -mb-[0.18em] text-center text-[22vw] leading-none font-extrabold tracking-[-0.06em] select-none">
        AFK Pug
      </div>
    </footer>
  );
}
