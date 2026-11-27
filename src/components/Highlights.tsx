"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { Pause, Play } from "./Icons";
import { Reveal } from "./Reveal";

/** How long each card stays before the next one, and how long the glide takes. */
const DURATION = 8000;
const GLIDE = 1400;

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const glows = ["#34c75940", "#5e5ce640", "#ffc23340", "#ff375f40", "#ff453a40", "#0a84ff40"];

/** Canopy-style carousel: wide cards, a progress pill and a pause button. */
export function Highlights({ t }: { t: Dict }) {
  const items = t.highlights.items;
  const track = useRef<HTMLDivElement>(null);
  const anim = useRef(0);
  const gliding = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [hovered, setHovered] = useState(false);

  const leftFor = useCallback((i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return 0;
    return card.offsetLeft - (el.clientWidth - card.clientWidth) / 2;
  }, []);

  /** Our own eased glide: the browser's smooth scroll is short and abrupt, and fights scroll-snap. */
  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      cancelAnimationFrame(anim.current);
      const from = el.scrollLeft;
      const to = Math.max(0, Math.min(leftFor(i), el.scrollWidth - el.clientWidth));
      setIndex(i);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(to - from) < 2) {
        el.scrollLeft = to;
        return;
      }
      gliding.current = true;
      el.style.scrollSnapType = "none";
      const start = performance.now();
      const stepFrame = (now: number) => {
        const k = Math.min(1, (now - start) / GLIDE);
        el.scrollLeft = from + (to - from) * easeInOut(k);
        if (k < 1) anim.current = requestAnimationFrame(stepFrame);
        else {
          gliding.current = false;
          el.style.scrollSnapType = "";
        }
      };
      anim.current = requestAnimationFrame(stepFrame);
    },
    [leftFor],
  );

  // When the visitor swipes, follow whichever card ends up in the middle.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let timer = 0;
    const onScroll = () => {
      if (gliding.current) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const centre = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let dist = Infinity;
        Array.from(el.children).forEach((c, i) => {
          const h = c as HTMLElement;
          const d = Math.abs(h.offsetLeft + h.clientWidth / 2 - centre);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setIndex(best);
      }, 90);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);

  // Only autoplay while on screen, and never with reduced motion.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(anim.current);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible || hovered) return;
    const id = setTimeout(() => {
      go((index + 1) % items.length);
      setCycle((n) => n + 1);
    }, DURATION);
    return () => clearTimeout(id);
  }, [playing, visible, hovered, index, cycle, go, items.length]);

  const running = playing && visible;

  return (
    <section
      className="overflow-hidden bg-paper pb-24 sm:pb-32"
      aria-roledescription="carousel"
      aria-label={t.highlights.title}
      // A card being read never slides away: autoplay waits while the pointer or focus is inside.
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">{t.highlights.title}</h2>
        </Reveal>
      </div>
      <div
        ref={track}
        className="no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] pt-2 pb-10"
        onPointerDown={() => {
          cancelAnimationFrame(anim.current);
          gliding.current = false;
          if (track.current) track.current.style.scrollSnapType = "";
          setPlaying(false);
        }}
      >
        {items.map((h, i) => {
          const on = index === i;
          return (
            <article
              key={h.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${items.length}`}
              aria-hidden={!on}
              className="relative grid w-[86vw] max-w-[920px] shrink-0 snap-center overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5 transition-[transform,opacity,box-shadow] duration-[1400ms] ease-[cubic-bezier(0.65,0,0.35,1)] sm:h-[460px] sm:grid-cols-[0.9fr_1.1fr]"
              style={{
                transform: on ? "scale(1)" : "scale(0.94)",
                opacity: on ? 1 : 0.55,
                boxShadow: on ? "0 30px 60px -35px rgba(0,0,0,0.35)" : "0 10px 30px -30px rgba(0,0,0,0.2)",
              }}
            >
              <div className="flex items-center p-8 sm:p-12">
                <p
                  className="text-[19px] leading-snug transition-[opacity,transform] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[21px]"
                  style={{ opacity: on ? 1 : 0.4, transform: on ? "none" : "translateY(10px)", transitionDelay: on ? "250ms" : "0ms" }}
                >
                  <strong className="font-semibold">{h.title}</strong> <span className="text-black/65">{h.body}</span>
                </p>
              </div>
              <div className="relative h-[360px] overflow-hidden bg-gradient-to-br from-[#1b1c22] via-[#0d0d10] to-black sm:h-auto">
                <div
                  aria-hidden="true"
                  className="absolute -top-20 -right-10 size-72 rounded-full blur-3xl transition-opacity duration-[1400ms]"
                  style={{ background: glows[i % glows.length], opacity: on ? 1 : 0.3 }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/img/${t.lang}/${h.img}.png`}
                  alt={h.alt ?? ""}
                  decoding="async"
                  className="absolute top-10 left-1/2 w-[62%] max-w-[300px] rounded-[22px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:top-12"
                  style={{ transform: `translateX(-50%) translateY(${on ? 0 : 40}px) scale(${on ? 1 : 0.96})`, transitionDelay: on ? "150ms" : "0ms" }}
                />
              </div>
            </article>
          );
        })}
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
              className={`relative h-2 overflow-hidden rounded-full transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${index === i ? "w-10 bg-black/15" : "w-2 bg-black/25 hover:bg-black/40"}`}
            >
              {index === i && (
                <span
                  key={`${i}-${cycle}-${running}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-ink"
                  style={{ width: running ? undefined : "100%", animation: running ? `hl-fill ${DURATION}ms linear forwards` : undefined }}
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
      <style>{`@keyframes hl-fill{from{width:0}to{width:100%}}`}</style>
    </section>
  );
}
