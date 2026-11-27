"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { site } from "@/lib/site";
import { AppMark } from "./AppMark";
import { Close } from "./Icons";

/** Floating glass bar. Starts dark over the hero; turns light once you scroll into light sections. */
export function Nav({ t, version, path = "" }: { t: Dict; version: string; path?: string }) {
  const [scrolled, setScrolled] = useState(false);
  /** On small screens the bar slides away while you scroll down, so it never sits on the text you read. */
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const home = `${t.base}/`;

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 120 && window.innerWidth < 768);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `${home}#features`, label: t.nav.features },
    { href: `${home}#agents`, label: t.nav.agents },
    { href: `${home}#safety`, label: t.nav.safety },
    { href: `${t.base}/changelog/`, label: t.nav.changelog },
    { href: `${t.base}/support/`, label: t.nav.support },
  ];
  // The other language, on the same page.
  const switchHref = t.lang === "en" ? `/th${path}` : path || "/";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 transition-transform duration-300 motion-reduce:transition-none ${hidden && !open ? "-translate-y-24" : ""}`}>
      <nav
        aria-label="Main"
        className={`flex w-full max-w-5xl items-center gap-2 rounded-full py-2 pr-2 pl-3 text-white transition-all duration-500 ${
          scrolled ? "glass-dark shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)] ring-1 ring-white/10" : "bg-transparent"
        }`}
      >
        <Link href={home} className="flex items-center gap-2.5 rounded-full pr-2 font-semibold tracking-tight">
          <AppMark size={28} />
          <span>AFK Pug</span>
          <span className="hidden rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/70 sm:inline">v{version}</span>
        </Link>
        <ul className="ml-auto hidden items-center gap-1 text-[13.5px] text-white/75 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href={switchHref} hrefLang={t.lang === "en" ? "th" : "en"} className="rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white">
              {t.switchLabel}
            </Link>
          </li>
        </ul>
        <a href={site.download} className="pill pill-light ml-auto !py-2 !text-[13.5px] md:ml-2" data-event="download">
          {t.nav.download}
        </a>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-full bg-white/10 md:hidden"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <Close width={16} height={16} />
          ) : (
            <span className="flex flex-col gap-1">
              <span className="h-0.5 w-4 rounded bg-white" />
              <span className="h-0.5 w-4 rounded bg-white" />
            </span>
          )}
        </button>
      </nav>
      {open && (
        <div id="mobile-menu" className="glass-dark animate-pop absolute inset-x-3 top-[4.25rem] rounded-3xl p-3 text-white ring-1 ring-white/10 md:hidden">
          <ul className="flex flex-col text-lg">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 hover:bg-white/10">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={switchHref} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-white/70 hover:bg-white/10">
                {t.switchLabel}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
