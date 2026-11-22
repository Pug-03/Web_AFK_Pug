"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { Pause, Play } from "./Icons";
import { Reveal } from "./Reveal";

const DURATION = 5200;

/** Canopy-style carousel: wide cards that scroll-snap, a progress pill and a pause button. */
export function Highlights({ t }: { t: Dict }) {
  const items = t.highlights.items;
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0);

  const go = useCallback((i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  }, []);

  // Which card is centred, from the scroll position.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const centre = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const h = c as HTMLElement;
        const d = Math.abs(h.offsetLeft - el.offsetLeft + h.clientWidth / 2 - centre);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setIndex(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Only autoplay while on screen, and never with reduced motion.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const id = setTimeout(() => {
      go((index + 1) % items.length);
      setTick((n) => n + 1);
    }, DURATION);
    return () => clearTimeout(id);
  }, [playing, visible, index, tick, go, items.length]);

  return (
    <section className="overflow-hidden bg-paper pb-24 sm:pb-32" aria-roledescription="carousel" aria-label={t.highlights.title}>
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">{t.highlights.title}</h2>
        </Reveal>
      </div>
      <div
        ref={track}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] pb-8"
        onPointerDown={() => setPlaying(false)}
      >
        {items.map((h, i) => (
          <article
            key={h.title}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${items.length}`}
            className="relative grid w-[86vw] max-w-[920px] shrink-0 snap-center overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-35px_rgba(0,0,0,0.35)] ring-1 ring-black/5 sm:h-[460px] sm:grid-cols-[0.9fr_1.1fr]"
          >
            <div className="flex items-center p-8 sm:p-12">
              <p className="text-[19px] leading-snug sm:text-[21px]">
                <strong className="font-semibold">{h.title}</strong> <span className="text-black/55">{h.body}</span>
              </p>
            </div>
            <div className="relative h-[360px] overflow-hidden bg-gradient-to-br from-[#1b1c22] via-[#0d0d10] to-black sm:h-auto">
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-10 size-72 rounded-full blur-3xl"
                style={{ background: ["#34c75933", "#5e5ce633", "#ffc23333", "#ff375f33", "#ff453a33", "#0a84ff33"][i % 6] }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/img/${t.lang}/${h.img}.png`}
                alt={h.alt ?? ""}
                loading="lazy"
                className="absolute top-10 left-1/2 w-[62%] max-w-[300px] rounded-[22px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-transform duration-700 sm:top-12"
                style={{ transform: `translateX(-50%) translateY(${index === i ? 0 : 24}px)` }}
              />
            </div>
          </article>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3">
        <div className="flex items-center gap-2 rounded-full bg-black/[0.06] px-4 py-3" role="tablist" aria-label={t.highlights.title}>
          {items.map((h, i) => (
            <button
              key={h.title}
              type="button"
              role="tab"
              aria-selected={index === i}
              aria-label={h.title}
              onClick={() => {
                setPlaying(false);
                go(i);
              }}
              className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ${index === i ? "w-10 bg-black/15" : "w-2 bg-black/25 hover:bg-black/40"}`}
            >
              {index === i && (
                <span
                  key={`${i}-${tick}-${playing && visible}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-ink"
                  style={{ width: playing && visible ? undefined : "100%", animation: playing && visible ? `fill ${DURATION}ms linear forwards` : undefined }}
                />
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="grid size-11 place-items-center rounded-full bg-black/[0.06] transition hover:bg-black/10"
          aria-label={playing ? t.highlights.pause : t.highlights.play}
        >
          {playing ? <Pause width={15} height={15} /> : <Play width={15} height={15} />}
        </button>
      </div>
      <style>{`@keyframes fill{from{width:0}to{width:100%}}`}</style>
    </section>
  );
}
