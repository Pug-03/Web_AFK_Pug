import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import { GetButtons, priceNote } from "./Buttons";
import { Reveal } from "./Reveal";
import { Arrow } from "./Icons";

export function Hero({ t, version }: { t: Dict; version: string }) {
  return (
    <section id="main" className="relative overflow-hidden bg-night pt-36 pb-16 text-white sm:pt-44">
      {/* starfield-like grain and a top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[80vh]"
        style={{ background: "radial-gradient(60% 60% at 50% 0%, rgba(110,120,255,0.22) 0%, rgba(5,5,6,0) 70%)" }}
      />
      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
        <Reveal>
          <Link
            href={`${t.base}/changelog/`}
            className="group inline-flex items-center gap-2 rounded-full bg-white/[0.07] py-1 pr-3 pl-1 text-[13px] text-white/75 ring-1 ring-white/10 transition hover:bg-white/[0.12]"
          >
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">{t.hero.eyebrow}</span>v{version}
            <Arrow width={13} height={13} className="transition group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="display mt-7 text-[clamp(2.7rem,8.4vw,6.6rem)]">
            <span className="block">{t.hero.title[0]}</span>
            <span className="block bg-gradient-to-b from-white to-white/45 bg-clip-text pb-[0.1em] text-transparent">{t.hero.title[1]}</span>
          </h1>
        </Reveal>
        <Reveal delay={160}>
          <p className="mx-auto mt-7 max-w-xl text-[17px] leading-relaxed text-white/60 sm:text-lg">{t.hero.lead}</p>
        </Reveal>
        <Reveal delay={240} className="mt-10">
          <GetButtons t={t} tone="light" />
          <p className="mt-4 text-[13px] text-white/40">
            {priceNote(t)} · {t.hero.req}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
