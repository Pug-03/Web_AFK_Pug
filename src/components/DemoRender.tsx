"use client";

import { useEffect, useRef, useState } from "react";
import { dicts, type Lang } from "@/lib/i18n";
import type { MacScene, Pose } from "@/lib/mac3d/scene";

/**
 * The README demo, rendered on the real MacBook model. Every frame is a pure function of time:
 * scripts/readme-demo.mjs calls window.__frame(t) and screenshots the page.
 * Storyline: agents work, click the A, close the lid, jobs finish under it, open on the summary,
 * start a 2-hour timer, end card.
 */
export const DEMO = { width: 1280, height: 720, duration: 19 };

const CAPTIONS = {
  en: {
    start: "Your agents are working",
    watch: "Click the A to see every job and its step",
    close: "Close the lid",
    away: "Screen off. Work keeps running",
    done: (n: number) => `${n} of 3 jobs done`,
    back: "Open it: everything is back, with a summary",
    timer: "No agent? Pick a time and press Go AFK",
    tag: "Close the lid. Your agents keep running.",
    note: "Real MacBook model, real app screens",
    iconTitle: "Read the A in the menu bar",
    iconOne: "One stroke for each agent working, up to three",
    iconRing: "No agents, kept awake: the ring empties as the timer runs out",
    iconRed: "Red and blinking: an agent is waiting for you",
    iconLabels: ["1 agent", "2 agents", "3 agents"],
  },
  th: {
    start: "Agent กำลังทำงาน",
    watch: "คลิก A ดูทุกงานและขั้นตอนปัจจุบัน",
    close: "พับจอได้เลย",
    away: "จอดับ แต่งานยังเดินต่อ",
    done: (n: number) => `เสร็จแล้ว ${n} จาก 3 งาน`,
    back: "เปิดจอ ทุกอย่างกลับมา พร้อมสรุปงาน",
    timer: "ไม่มี Agent ก็เลือกเวลาแล้วกดเริ่ม AFK",
    tag: "พับจอได้เลย Agent ยังทำงานต่อ",
    note: "โมเดล MacBook จริง และหน้าจอจริงของแอป",
    iconTitle: "อ่านตัว A ที่แถบเมนู",
    iconOne: "ขีดข้างตัว A หนึ่งขีดต่อหนึ่ง Agent ที่กำลังทำงาน สูงสุดสามขีด",
    iconRing: "ไม่มี Agent แต่ยังเปิดค้างไว้: วงแหวนค่อยๆ หมดตามเวลาที่เหลือ",
    iconRed: "แดงและกะพริบ: มี Agent รอคุณตอบ",
    iconLabels: ["1 Agent", "2 Agent", "3 Agent"],
  },
};
const TERMINAL = ['$ claude "fix the failing payment tests"', "> Reading src/checkout.ts", "> Editing 4 files", "> Running the tests…", "✓ 128 passed"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
/** 0 before a, 1 after b, eased between. */
const span = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Visible between a and b, fading over `fade` seconds at each end. */
const win = (t: number, a: number, b: number, fade = 0.2) => span(t, a, a + fade) * (1 - span(t, b - fade, b));

// The app panel on the display, in design units (see lib/mac3d/screen.ts), showing 800 px wide screenshots.
const PANEL = { left: 836, top: 46, width: 318 };
const K = PANEL.width / 800;
const onPanel = (x: number, y: number): [number, number] => [PANEL.left + x * K, PANEL.top + y * K];
const SPOTS = { claudeRow: onPanel(420, 742), close: onPanel(717, 625), twoHours: onPanel(340, 392), goAFK: onPanel(400, 504) };
const CLICKS = [1.3, 7.95, 8.85, 9.55];

/** A point on the open display (u, v from its top left) in world metres. Measured from the model. */
const onDisplay = (u: number, v: number): [number, number, number] => [lerp(-0.15, 0.15, u), lerp(0.197, 0.013, v), lerp(-0.185, -0.118, v)];

type Shots = Record<"working" | "away" | "idle" | "timer", HTMLImageElement>;

function load(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = src;
  });
}

export function DemoRender() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const l = params.get("lang") === "th" ? "th" : "en";
    setLang(l);
    const t = dicts[l];
    const c = CAPTIONS[l];
    let mac: MacScene | null = null;
    let disposed = false;

    (async () => {
      const [{ MacScene }, screen] = await Promise.all([import("@/lib/mac3d/scene"), import("@/lib/mac3d/screen")]);
      document.documentElement.lang = l;
      await document.fonts.ready;
      screen.adoptDocumentFonts();
      const names = ["working", "away", "idle", "timer"] as const;
      const imgs = await Promise.all(names.map((n) => load(`/img/${l}/${n}.png`)));
      const shots = Object.fromEntries(names.map((n, i) => [n, imgs[i]])) as Shots;
      const scale = Number(params.get("scale") || 2);
      mac = new MacScene(canvas.current!, { pixelRatio: scale, preserveDrawingBuffer: true });
      mac.setSize(DEMO.width, DEMO.height);
      await mac.load("/models/macbook-pro-14.glb");
      if (disposed) return;

      const { DESIGN_W, DESIGN_H } = screen;
      const ctx = mac.screenCanvas.getContext("2d")!;
      const s = mac.screenCanvas.width / DESIGN_W;

      const cursorPath = (): [number, number, number][] => {
        const a: [number, number] = [screen.menuA.x, screen.menuA.y];
        return [
          [0.9, 640, 330],
          [1.3, ...a],
          [1.95, ...SPOTS.claudeRow],
          [3.2, ...SPOTS.claudeRow],
          [3.5, 700, 330],
          [7.2, 660, 340],
          [7.85, ...SPOTS.close],
          [8.15, ...SPOTS.close],
          [8.75, ...SPOTS.twoHours],
          [9.05, ...SPOTS.twoHours],
          [9.45, ...SPOTS.goAFK],
          [9.75, ...SPOTS.goAFK],
          [10.4, 760, 330],
        ];
      };
      const cursorAt = (time: number): [number, number] => {
        const path = cursorPath();
        if (time <= path[0][0]) return [path[0][1], path[0][2]];
        for (let i = 1; i < path.length; i++) {
          if (time <= path[i][0]) {
            const k = smooth((time - path[i - 1][0]) / (path[i][0] - path[i - 1][0]));
            return [lerp(path[i - 1][1], path[i][1], k), lerp(path[i - 1][2], path[i][2], k)];
          }
        }
        const last = path[path.length - 1];
        return [last[1], last[2]];
      };

      const paint = (time: number, lid: number) => {
        const after = time > 6;
        ctx.save();
        ctx.setTransform(s, 0, 0, s, 0, 0);
        screen.wallpaper(ctx);
        screen.dock(ctx);

        // terminal
        const typed = Math.floor(clamp((time - 0.1) / 0.8) * 3) + (time > 7.2 ? 2 : 0);
        screen.shadow(ctx, 60, 30, 0.6);
        screen.fill(ctx, "rgba(16,17,20,0.94)", () => screen.rr(ctx, 60, 90, 610, 250, 14));
        screen.noShadow(ctx);
        ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
          ctx.beginPath();
          ctx.arc(82 + i * 22, 112, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        });
        TERMINAL.forEach((line, i) => {
          if (i < typed) screen.text(ctx, line, 86, 168 + i * 30, screen.font(400, 18, true), i === 4 ? "#62d98e" : "rgba(255,255,255,0.85)");
        });

        // the app panel: real screenshots, with hovers, presses and the countdown
        const panelOn = Math.max(win(time, 1.35, 3.5), span(time, 7.0, 7.3) * (1 - span(time, 11.9, 12.2)));
        if (panelOn > 0.01) {
          ctx.save();
          ctx.globalAlpha = panelOn;
          screen.shadow(ctx, 60, 24, 0.7);
          screen.fill(ctx, "#141416", () => screen.rr(ctx, PANEL.left, PANEL.top, PANEL.width, DESIGN_H - PANEL.top - 10, 16));
          screen.noShadow(ctx);
          ctx.beginPath();
          ctx.roundRect(PANEL.left, PANEL.top, PANEL.width, DESIGN_H - PANEL.top - 10, 16);
          ctx.clip();
          const layers: [keyof Shots, number][] = [
            ["working", win(time, 1.3, 3.6, 0.05)],
            ["away", win(time, 6.9, 8.2, 0.1)],
            ["idle", win(time, 8.0, 9.8, 0.15)],
            ["timer", span(time, 9.6, 9.8)],
          ];
          for (const [name, o] of layers) {
            if (o <= 0.01) continue;
            const img = shots[name];
            ctx.globalAlpha = panelOn * o;
            ctx.drawImage(img, PANEL.left, PANEL.top, PANEL.width, (img.height / img.width) * PANEL.width);
          }
          const press = (at: number) => Math.max(0, 1 - Math.abs(time - at) / 0.12);
          const box = (x: number, y: number, w: number, h: number, o: number, round = 8, color = "rgba(255,255,255,0.12)") => {
            if (o <= 0.01) return;
            ctx.globalAlpha = panelOn * o;
            screen.fill(ctx, color, () => screen.rr(ctx, PANEL.left + x * K, PANEL.top + y * K, w * K, h * K, round));
          };
          box(30, 688, 740, 112, win(time, 1.9, 3.3, 0.15) * 0.9);
          box(700, 608, 34, 34, press(7.95), 17 * K * 2);
          box(281, 364, 118, 58, press(8.85));
          box(36, 466, 728, 76, press(9.55), 8, "rgba(0,0,0,0.22)");
          if (time > 9.6) {
            const left = Math.max(0, 7200 - Math.floor(Math.max(0, time - 9.7)));
            const clock = `${Math.floor(left / 3600)}:${String(Math.floor(left / 60) % 60).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
            ctx.globalAlpha = panelOn * span(time, 9.6, 9.8);
            ctx.fillStyle = "#0e0e10";
            ctx.fillRect(PANEL.left + 30 * K, PANEL.top + 148 * K, 420 * K, 92 * K);
            screen.text(ctx, clock, PANEL.left + 36 * K, PANEL.top + 222 * K, screen.font(300, 96 * K), "#f5f5f7");
          }
          ctx.restore();
        }

        screen.menuBar(ctx, { t, after, tick: 0 });

        // cursor and click ripples
        const screenOn = 1 - span(lid, 0.25, 0.75);
        const cursorOn = Math.max(win(time, 0.85, 3.55), win(time, 7.15, 10.9)) * screenOn;
        for (const at of CLICKS) {
          const k = (time - at) / 0.45;
          if (k < 0 || k > 1) continue;
          const [x, y] = cursorAt(at);
          ctx.beginPath();
          ctx.arc(x, y, 17 * lerp(0.3, 1.6, k), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.8})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        if (cursorOn > 0.01) {
          const [x, y] = cursorAt(time);
          const squeeze = 1 - 0.18 * Math.max(...CLICKS.map((at) => Math.max(0, 1 - Math.abs(time - at) / 0.12)));
          ctx.save();
          ctx.globalAlpha = cursorOn;
          ctx.translate(x, y);
          ctx.scale(1.35 * squeeze, 1.35 * squeeze);
          screen.shadow(ctx, 4, 2, 0.5);
          const arrow = new Path2D("M1 1v17.5l4.6-4.4 2.9 6.6 2.8-1.2-2.8-6.5h6.3z");
          ctx.fillStyle = "#fff";
          ctx.fill(arrow);
          screen.noShadow(ctx);
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 1.2;
          ctx.stroke(arrow);
          ctx.restore();
        }
        ctx.restore();
        mac!.screenChanged();
      };

      const frame = (time: number) => {
        // Lid: closes 3.6–4.5 s, opens 6.2–7.1 s.
        const lid = span(time, 3.6, 4.5) * (1 - span(time, 6.2, 7.1));
        const zoomIn = span(time, 1.35, 1.9) * (1 - span(time, 3.15, 3.6)) + span(time, 7.1, 7.6) * (1 - span(time, 11.2, 11.8));
        const focus = onDisplay((PANEL.left + PANEL.width / 2) / DESIGN_W, 0.42);
        const wide: Pose = {
          lid,
          elevation: lerp(13, 34, smooth(lid)),
          azimuth: lerp(-6, -24, smooth(lid)) + Math.sin(time * 0.5) * 3 * (1 - zoomIn),
          zoom: lerp(1.08, 1, lid),
          target: [0, lerp(0.08, 0.01, smooth(lid)), 0],
          screen: 1 - span(lid, 0.25, 0.75),
        };
        const near: Pose = { ...wide, elevation: 7, azimuth: -9, zoom: 0.62, target: focus };
        const mix = (a: number, b: number) => lerp(a, b, zoomIn);
        mac!.setPose({
          lid,
          elevation: mix(wide.elevation, near.elevation),
          azimuth: mix(wide.azimuth, near.azimuth),
          zoom: mix(wide.zoom, near.zoom),
          target: [mix(wide.target[0], near.target[0]), mix(wide.target[1], near.target[1]), mix(wide.target[2], near.target[2])],
          screen: wide.screen,
        });
        paint(time, lid);
        mac!.render();

        // overlay: captions, the status under the lid, the end card
        const o = overlay.current!;
        const cues: [number, number, string][] = [
          [0.05, 1.3, c.start],
          [1.4, 3.4, c.watch],
          [3.5, 4.6, c.close],
          [4.7, 6.2, c.away],
          [6.4, 8.5, c.back],
          [8.6, 11.6, c.timer],
        ];
        const cap = o.querySelector<HTMLElement>("[data-cap]")!;
        const cue = cues.find(([a, b]) => time >= a && time <= b);
        cap.textContent = cue ? cue[2] : "";
        cap.style.opacity = cue ? String(span(time, cue[0], cue[0] + 0.25) * (1 - span(time, cue[1] - 0.2, cue[1]))) : "0";
        cap.style.transform = `translateX(-50%) translateY(${cue ? lerp(10, 0, span(time, cue[0], cue[0] + 0.35)) : 0}px)`;
        const done = time < 5.0 ? 0 : time < 5.4 ? 1 : time < 5.8 ? 2 : 3;
        const status = o.querySelector<HTMLElement>("[data-status]")!;
        status.style.opacity = String(win(time, 4.6, 6.2, 0.3));
        status.querySelector("[data-done]")!.textContent = c.done(done);
        status.querySelectorAll<HTMLElement>("i").forEach((dot, i) => (dot.style.background = i < done ? "#62d98e" : "rgba(255,255,255,0.2)"));
        status.querySelector<HTMLElement>("[data-live]")!.style.opacity = String(0.55 + 0.45 * Math.sin(time * 5));
        const end = span(time, 17.7, 18.3);
        const card = o.querySelector<HTMLElement>("[data-end]")!;
        card.style.opacity = String(end);
        card.querySelector<HTMLElement>("img")!.style.transform = `scale(${lerp(0.94, 1, end)})`;

        // the menu bar icon explained: each part appears in turn, the strokes draw in
        const ex = o.querySelector<HTMLElement>("[data-icons]")!;
        ex.style.opacity = String(win(time, 12.2, 17.9, 0.4));
        ex.querySelectorAll<HTMLElement>("[data-part]").forEach((part, i) => {
          const at = 12.7 + i * 1.6;
          const k = span(time, at, at + 0.5);
          part.style.opacity = String(k);
          part.style.transform = `translateY(${lerp(18, 0, k)}px)`;
        });
        ex.querySelectorAll<SVGPathElement>("[data-stroke]").forEach((line) => {
          const n = Number(line.dataset.stroke);
          const k = span(time, 13.0 + n * 0.45, 13.4 + n * 0.45);
          line.style.opacity = String(k);
        });
        const ring = ex.querySelector<SVGCircleElement>("[data-ring]");
        if (ring) ring.style.strokeDashoffset = String(lerp(0, 1, clamp((time - 14.5) / 2.4)) * 75.4);
        const badge = ex.querySelector<HTMLElement>("[data-badge]");
        if (badge) badge.style.opacity = String(Math.sin(time * 5) > 0 ? 1 : 0.55);
      };

      (window as unknown as { __frame: (t: number) => void }).__frame = frame;
      frame(0);
      (window as unknown as { __ready: boolean }).__ready = true;
    })();
    return () => {
      disposed = true;
      mac?.dispose();
    };
  }, []);

  const c = CAPTIONS[lang];
  return (
    <div className="relative overflow-hidden text-[#f5f5f7]" style={{ width: DEMO.width, height: DEMO.height, background: "radial-gradient(70% 62% at 50% 34%,#2b2c34 0%,#141419 52%,#07070a 100%)" }}>
      <canvas ref={canvas} className="absolute inset-0" style={{ width: DEMO.width, height: DEMO.height }} />
      <div ref={overlay} className="absolute inset-0">
        <div data-status className="absolute top-[94px] left-1/2 flex -translate-x-1/2 items-center gap-[14px] rounded-full bg-[#0a0a0e] px-[22px] py-[13px] text-[21px] font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" style={{ opacity: 0 }}>
          <span data-live className="size-[10px] rounded-full bg-[#62d98e]" />
          <span data-done />
          {[0, 1, 2].map((i) => (
            <i key={i} className="block size-[10px] rounded-full" />
          ))}
        </div>
        <div data-cap className="absolute bottom-[34px] left-1/2 rounded-full bg-[#0a0a0e] px-[22px] py-[10px] text-[26px] font-semibold tracking-[-0.01em] whitespace-nowrap shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" />
        <div className="absolute right-[26px] bottom-[18px] text-[13px] text-white/35">{c.note}</div>
        <div data-icons className="absolute inset-0 flex flex-col items-center justify-center gap-[34px] bg-[#07070a]" style={{ opacity: 0 }}>
          <b className="text-[44px] font-bold tracking-[-0.02em]">{c.iconTitle}</b>
          <div className="flex items-start gap-[56px]">
            <div data-part className="flex w-[380px] flex-col items-center gap-[18px]" style={{ opacity: 0 }}>
              <div className="flex items-end gap-[26px]">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex flex-col items-center gap-[8px]">
                    <svg width={(32 + 8 * n) * 2.6} height={32 * 2.6} viewBox={`0 0 ${32 + 8 * n} 32`} fill="none" stroke="#f5f5f7" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 26.5 16 5.5 26 26.5" />
                      {Array.from({ length: n }, (_, j) => (
                        <path key={j} data-stroke={j + 1} d={`M${16 + 8 * (j + 1)} 5.5 ${26 + 8 * (j + 1)} 26.5`} style={{ opacity: 0 }} />
                      ))}
                    </svg>
                    <span className="text-[15px] text-white/55">{c.iconLabels[n - 1]}</span>
                  </div>
                ))}
              </div>
              <span className="text-center text-[22px] leading-snug font-semibold">{c.iconOne}</span>
            </div>
            <div data-part className="flex w-[300px] flex-col items-center gap-[18px]" style={{ opacity: 0 }}>
              <svg width="112" height="112" viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="15" stroke="rgba(255,255,255,0.22)" strokeWidth="2.2" />
                <circle data-ring cx="18" cy="18" r="12" transform="rotate(-90 18 18)" stroke="#f5f5f7" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="75.4" style={{ strokeDashoffset: 0 }} />
                <path d="M12.6 24.2 18 12.8 23.4 24.2" stroke="#f5f5f7" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-center text-[22px] leading-snug font-semibold">{c.iconRing}</span>
            </div>
            <div data-part className="flex w-[300px] flex-col items-center gap-[18px]" style={{ opacity: 0 }}>
              <div data-badge className="flex h-[84px] items-center gap-[12px] rounded-[16px] bg-[#e5141f] px-[22px] text-[40px] font-semibold text-white">
                <svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 26.5 16 5.5 26 26.5" /></svg>
                2
              </div>
              <span className="text-center text-[22px] leading-snug font-semibold">{c.iconRed}</span>
            </div>
          </div>
        </div>
        <div data-end className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-[#07070a]" style={{ opacity: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/icon.png" alt="" width={128} height={128} />
          <b className="text-[46px] font-bold tracking-[-0.02em]">AFK Pug</b>
          <span className="text-[24px] text-white/65">{c.tag}</span>
        </div>
      </div>
    </div>
  );
}
