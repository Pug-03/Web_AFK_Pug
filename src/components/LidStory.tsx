"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { MacScene, Pose } from "@/lib/mac3d/scene";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Where each part of the story sits on the scroll, from 0 to 1. */
const T = { closeFrom: 0.14, closeTo: 0.44, openFrom: 0.6, openTo: 0.84, swap: 0.52 };

/** The camera and lid for a story position p. */
export function storyPose(p: number): Pose {
  const c = easeInOut(range(p, T.closeFrom, T.closeTo)) * (1 - easeInOut(range(p, T.openFrom, T.openTo)));
  const k = smooth(c);
  return {
    lid: c,
    elevation: lerp(14, 36, k),
    azimuth: lerp(-4, -26, k) + Math.sin(p * Math.PI * 2) * 2,
    zoom: lerp(1, 0.9, k),
    target: [0, lerp(0.085, 0.012, k), lerp(0, 0.01, k)],
    screen: 1 - smooth(range(c, 0.28, 0.8)),
  };
}

/**
 * The scroll story on a real MacBook model: agents working, the lid closes and the display goes
 * dark, then it opens on the "While you were away" summary. Scroll sets a target; the pose
 * follows with a little inertia so the lid moves smoothly whatever the input device.
 */
export function LidStory({ t }: { t: Dict }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mac = useRef<MacScene | null>(null);
  const [step, setStep] = useState(0);
  const [after, setAfter] = useState(false);
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [live, setLive] = useState(false);
  const redraw = useRef<() => void>(() => {});

  // Load three.js and the model only on the client, once.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let disposed = false;
    let scene: MacScene | null = null;
    (async () => {
      try {
        const [{ MacScene }, { adoptDocumentFonts }] = await Promise.all([import("@/lib/mac3d/scene"), import("@/lib/mac3d/screen")]);
        await document.fonts?.ready;
        if (disposed) return;
        adoptDocumentFonts();
        scene = new MacScene(el);
        const box = el.parentElement!;
        scene.setSize(box.clientWidth, box.clientHeight);
        await scene.load("/models/macbook-pro-14.glb");
        if (disposed) return scene.dispose();
        mac.current = scene;
        redraw.current();
        setReady(true);
      } catch (e) {
        console.warn("MacBook 3D unavailable", e);
        setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      scene?.dispose();
      mac.current = null;
    };
  }, []);

  // Keep the canvas the size of its box.
  useEffect(() => {
    const el = canvas.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      mac.current?.setSize(el.clientWidth, el.clientHeight);
      mac.current?.render();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Redraw the display whenever what it shows changes.
  useEffect(() => {
    redraw.current = async () => {
      const m = mac.current;
      if (!m) return;
      const { drawScreen } = await import("@/lib/mac3d/screen");
      drawScreen(m.screenCanvas, { t, after, tick });
      m.screenChanged();
      m.render();
    };
    redraw.current();
  }, [t, after, tick, ready]);

  // The agents move through their steps while the story is on screen.
  useEffect(() => {
    if (!live || after) return;
    const id = setInterval(() => setTick((n) => n + 1), 1700);
    return () => clearInterval(id);
  }, [live, after]);

  // Scroll → pose, with inertia.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let goal = 0;
    let now = -1;
    let last = performance.now();
    let frame = 0;
    let lastStep = -1;
    let lastAfter: boolean | null = null;

    const read = () => {
      const r = el.getBoundingClientRect();
      goal = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    const apply = (p: number) => {
      const m = mac.current;
      if (m) {
        m.setPose(storyPose(p));
        m.render();
      }
      const st = p < 0.3 ? 0 : p < 0.64 ? 1 : 2;
      if (st !== lastStep) setStep((lastStep = st));
      const af = p >= T.swap;
      if (af !== lastAfter) setAfter((lastAfter = af));
    };
    const loop = (time: number) => {
      const dt = Math.min(64, time - last);
      last = time;
      const k = reduced ? 1 : 1 - Math.pow(1 - 0.08, dt / 16.67);
      now = now < 0 ? goal : now + (goal - now) * k;
      if (Math.abs(goal - now) < 0.0003) now = goal;
      apply(now);
      frame = now === goal ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      read();
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    read();
    now = goal;
    apply(now);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(frame);
    };
  }, [ready]);

  const statusColor = ["bg-work", "bg-work", "bg-white/60"][step];

  return (
    <section ref={section} aria-label={t.story.label} className="relative h-[420vh] bg-night text-white">
      <div className="sticky top-0 flex h-svh flex-col items-center overflow-hidden pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[60%] left-1/2 h-[70vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-[background] duration-1000"
          style={{ background: step === 1 ? "radial-gradient(closest-side, rgba(52,199,89,0.13), transparent)" : "radial-gradient(closest-side, rgba(110,120,255,0.2), transparent)" }}
        />

        <ol className="relative z-10 grid h-[8.5rem] w-full max-w-2xl shrink-0 place-items-center px-4 text-center" aria-live="polite">
          {t.story.steps.map((s, i) => (
            <li
              key={s.title}
              className="col-start-1 row-start-1 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ opacity: step === i ? 1 : 0, transform: `translateY(${(i - step) * 18}px)`, filter: step === i ? "none" : "blur(6px)" }}
              aria-hidden={step !== i}
            >
              <p className="mb-2 text-[13px] font-semibold tracking-wide text-white/45">{i + 1} / 3</p>
              <h2 className="headline text-3xl sm:text-5xl">{s.title}</h2>
              <p className="mx-auto mt-3 max-w-md text-[15px] text-white/60 sm:text-base">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="relative w-full flex-1">
          <canvas
            ref={canvas}
            role="img"
            aria-label={t.story.steps.map((s) => s.title).join(" ")}
            className="absolute inset-0 h-full w-full transition-opacity duration-1000"
            style={{ opacity: ready ? 1 : 0 }}
          />
          {!ready && !failed && (
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <div className="size-10 animate-spin rounded-full border-2 border-white/15 border-t-white/70" />
            </div>
          )}
          {failed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/img/${t.lang}/hero.png`} alt="" className="absolute inset-x-0 top-1/2 mx-auto w-[min(90%,900px)] -translate-y-1/2 rounded-3xl" />
          )}
        </div>

        <div className="relative z-10 mb-8 flex shrink-0 items-center gap-2.5 rounded-full bg-white/[0.07] px-4 py-2 text-sm text-white/80 ring-1 ring-white/10 backdrop-blur">
          <span className="relative flex size-2">
            {step < 2 && <span className={`animate-ping-dot absolute inset-0 rounded-full ${statusColor}`} />}
            <span className={`relative size-2 rounded-full ${statusColor}`} />
          </span>
          <span className="tabular-nums">{t.story.status[step]}</span>
        </div>
      </div>
    </section>
  );
}
