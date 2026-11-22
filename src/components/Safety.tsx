"use client";

import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import { BatteryLow, Key, Plus, Shield, Thermo } from "./Icons";
import { Reveal } from "./Reveal";

const icons = [BatteryLow, Thermo, Shield, Key];

/** Dark cards that scroll sideways; the + flips a card to its details. */
export function Safety({ t }: { t: Dict }) {
  const [open, setOpen] = useState<number | null>(null);
  const s = t.safety;
  return (
    <section id="safety" className="scroll-mt-20 overflow-hidden bg-night py-24 text-white sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">
            {s.title[0]}
            <br />
            <span className="text-white/45">{s.title[1]}</span>
          </h2>
        </Reveal>
      </div>
      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory scroll-px-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] gap-4 overflow-x-auto px-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] pb-4">
        {s.cards.map((c, i) => {
          const Icon = icons[i];
          const isOpen = open === i;
          return (
            <Reveal key={c.title} delay={i * 70} className="shrink-0 snap-start">
              <article className="relative flex h-[290px] w-[260px] flex-col rounded-[26px] bg-card p-7 sm:w-[280px]">
                <div className={`transition-opacity duration-300 ${isOpen ? "opacity-0" : "opacity-100"}`} aria-hidden={isOpen}>
                  <Icon width={46} height={46} className="text-work" strokeWidth={1.6} />
                  <h3 className="mt-8 text-[17px] font-semibold text-work">{c.title}</h3>
                  <p className="mt-1 text-[16px] font-semibold leading-snug text-white/90">{c.body}</p>
                </div>
                <p
                  id={`safety-${i}`}
                  className={`absolute inset-x-7 top-7 bottom-20 text-[15.5px] leading-relaxed text-white/80 transition-opacity duration-300 ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  aria-hidden={!isOpen}
                >
                  {c.more}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`safety-${i}`}
                  aria-label={`${s.more}: ${c.title}`}
                  className="absolute right-6 bottom-6 grid size-8 place-items-center rounded-full bg-white/85 text-ink transition hover:bg-white"
                >
                  <Plus width={15} height={15} className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                </button>
              </article>
            </Reveal>
          );
        })}
      </div>
      <div className="mx-auto mt-8 max-w-6xl px-6">
        <Reveal>
          <div className="flex flex-col gap-4 rounded-[26px] bg-wait p-8 text-ink sm:flex-row sm:items-center sm:gap-10 sm:p-10">
            <Thermo width={52} height={52} strokeWidth={1.5} className="shrink-0" />
            <p className="text-2xl leading-tight font-bold tracking-tight sm:max-w-sm">{s.banner.title}</p>
            <p className="text-[15.5px] leading-relaxed text-black/65 sm:ml-auto sm:max-w-sm">{s.banner.body}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
