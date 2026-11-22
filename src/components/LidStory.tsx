"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { AppMark } from "./AppMark";
import { MenuBar } from "./MenuBar";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * The hero story, driven by scroll: a MacBook with agents working, the screen goes dark
 * and the lid closes, then it opens again on the "While you were away" summary.
 */
export function LidStory({ t }: { t: Dict }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(clamp(-r.top / Math.max(1, total)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Timeline: 0–.22 working · .22–.3 screen off · .3–.5 lid closes · .5–.64 closed · .64–.82 opens · then summary.
  const off = range(p, 0.2, 0.3);
  const closing = ease(range(p, 0.3, 0.5));
  const opening = ease(range(p, 0.64, 0.82));
  const angle = reduced ? 0 : -90 * closing * (1 - opening);
  const after = p >= 0.64;
  const screenDark = after ? 1 - range(p, 0.72, 0.84) : off;
  const step = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
  const statusColor = ["bg-work", "bg-work", "bg-white/60"][step];

  return (
    <section ref={ref} aria-label={t.story.label} className="relative h-[320vh] bg-night text-white">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-4 pt-16">
        {/* soft light behind the laptop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[70vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
          style={{ background: step === 1 ? "rgba(52,199,89,0.10)" : "rgba(120,140,255,0.14)" }}
        />

        <ol className="relative z-10 mb-6 grid h-[7.5rem] w-full max-w-xl place-items-center text-center sm:mb-10" aria-live="polite">
          {t.story.steps.map((s, i) => (
            <li
              key={s.title}
              className="col-start-1 row-start-1 transition-all duration-700"
              style={{ opacity: step === i ? 1 : 0, transform: `translateY(${(i - step) * 14}px)` }}
              aria-hidden={step !== i}
            >
              <p className="mb-2 text-[13px] font-semibold tracking-wide text-white/45">
                {i + 1} / 3
              </p>
              <h2 className="headline text-3xl sm:text-5xl">{s.title}</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] text-white/60 sm:text-base">{s.body}</p>
            </li>
          ))}
        </ol>

        {/* The MacBook */}
        <div className="relative z-10 w-[min(92vw,880px)]" style={{ perspective: "6000px" }}>
          <div style={{ transformStyle: "preserve-3d", transform: `translateY(${-(closing * (1 - opening)) * 22}%) rotateX(-7deg)` }}>
            <div
              className="relative mx-auto w-[86%]"
              style={{ transformStyle: "preserve-3d", transformOrigin: "50% 100%", transform: `rotateX(${angle}deg)` }}
            >
              {/* Lid front: bezel + screen */}
              <div className="relative aspect-[16/10.4] rounded-[2.2%/3.4%] bg-[#0d0d0f] p-[1.6%] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] [backface-visibility:hidden]">
                <div className="relative h-full w-full overflow-hidden rounded-[1%] bg-black">
                  <Screen after={after} t={t} />
                  <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: screenDark }} />
                  {/* notch */}
                  <div className="absolute top-0 left-1/2 h-[4.2%] w-[17%] -translate-x-1/2 rounded-b-[0.6vw] bg-[#0d0d0f]" />
                </div>
              </div>
              {/* Lid back: aluminium with the mark */}
              <div
                className="absolute inset-0 grid place-items-center rounded-[2.2%/3.4%] bg-gradient-to-b from-[#3a3b40] to-[#24252a] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] [backface-visibility:hidden]"
                style={{ transform: "rotateX(180deg)" }}
              >
                <AppMark size={56} className="opacity-70" />
                {/* still working under the lid */}
                <span className="animate-breathe absolute inset-x-[20%] -bottom-3 h-6 rounded-full bg-work/40 blur-xl" />
              </div>
            </div>
            {/* Base */}
            <div className="relative mx-auto h-[clamp(8px,1.6vw,16px)] w-full rounded-b-[40%_100%] bg-gradient-to-b from-[#5b5c61] via-[#3b3c40] to-[#1b1b1e] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]">
              <div className="absolute top-0 left-1/2 h-[45%] w-[14%] -translate-x-1/2 rounded-b-xl bg-[#26272b]" />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex items-center gap-2.5 rounded-full bg-white/[0.07] px-4 py-2 text-sm text-white/80 ring-1 ring-white/10 sm:mt-12">
          <span className="relative flex size-2">
            {step < 2 && <span className={`animate-ping-dot absolute inset-0 rounded-full ${statusColor}`} />}
            <span className={`relative size-2 rounded-full ${statusColor}`} />
          </span>
          <span className="tabular-nums">{t.story.status[step]}</span>
        </div>

        {/* progress rail */}
        <div aria-hidden="true" className="absolute right-5 bottom-8 hidden h-24 w-0.5 overflow-hidden rounded-full bg-white/10 sm:block">
          <div className="w-full rounded-full bg-white/70" style={{ height: `${p * 100}%` }} />
        </div>
      </div>
    </section>
  );
}

function Screen({ after, t }: { after: boolean; t: Dict }) {
  const lang = t.lang;
  return (
    <div className="absolute inset-0">
      {/* wallpaper */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 15% 110%, #3b4cca 0%, transparent 55%), radial-gradient(90% 80% at 100% 0%, #7b2ff7 0%, transparent 55%), radial-gradient(80% 80% at 60% 60%, #0f1a3d 0%, #05060d 100%)",
        }}
      />
      <MenuBar compact state={after ? "idle" : "working"} />
      {/* terminal window on the left */}
      <div className="absolute top-[13%] left-[4%] w-[52%] overflow-hidden rounded-[1.2%/2%] bg-[#111214]/90 font-mono text-[clamp(4px,0.95vw,11px)] leading-[1.55] text-white/80 shadow-2xl ring-1 ring-white/10">
        <div className="flex items-center gap-[0.5em] bg-white/5 px-[1em] py-[0.6em]">
          <span className="size-[0.8em] rounded-full bg-[#ff5f57]" />
          <span className="size-[0.8em] rounded-full bg-[#febc2e]" />
          <span className="size-[0.8em] rounded-full bg-[#28c840]" />
          <span className="ml-[1em] text-white/40">billing-api — claude</span>
        </div>
        <div className="space-y-[0.2em] p-[1.2em]">
          <p className="text-white/45">&gt; Fix the failing payment tests</p>
          <p>
            <span className="text-work">●</span> Reading checkout.ts
          </p>
          <p>
            <span className="text-work">●</span> Editing checkout.ts
          </p>
          <p>
            <span className="text-work">●</span> Running pnpm test
          </p>
          {after ? (
            <p className="text-work">✓ 48 tests passed. Done.</p>
          ) : (
            <p className="text-white/50">
              <span className="animate-breathe">▍</span>
            </p>
          )}
        </div>
      </div>
      {/* the AFK Pug panel under the A */}
      <div className="absolute top-[9%] right-[3%] w-[30%] overflow-hidden rounded-[4%/3%] shadow-2xl ring-1 ring-white/15">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={after ? "away" : "working"}
          src={`/img/${lang}/${after ? "away" : "working"}.png`}
          alt=""
          className="animate-pop block h-auto w-full"
          style={{ aspectRatio: "800 / 1000", objectFit: "cover", objectPosition: "top" }}
        />
      </div>
    </div>
  );
}
