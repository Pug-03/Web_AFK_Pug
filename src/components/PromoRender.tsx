"use client";

import { useEffect, useRef } from "react";
import { dicts, type Lang } from "@/lib/i18n";
import type { MacScene, Pose } from "@/lib/mac3d/scene";

/**
 * The long promo ("coming soon"), rendered on the real MacBook model with the app's real screens.
 * Every frame is a pure function of time: scripts/promo-video.mjs calls window.__frame(t),
 * screenshots the page, and reads window.CUES for the soundtrack.
 */
export const PROMO = { width: 1920, height: 1080, duration: 52 };

const COPY = {
  en: {
    intro: ["You give your AI agent", "a big job."],
    close: "Then you close the lid…",
    sleep: "Your Mac falls asleep.",
    stops: "The work stops.",
    whatIf: "What if",
    kept: "it kept going?",
    tag: "Close the lid. Your agents keep running.",
    strokes: ["One stroke in the menu bar", "for every agent at work."],
    panel: ["See every agent", "and what it's doing."],
    walk: "Close the lid. Walk away.",
    pill: "Screen off · work keeps running",
    done: (n: number) => `${n} of 3 jobs done`,
    summary: ["Come back", "to a summary."],
    summarySub: "Time away, steps taken, jobs finished.",
    features: [
      { title: ["An agent", "needs you?"], sub: "Answer it right from the menu bar.", badge: "Needs you" },
      { title: ["Hit your", "usage limit?"], sub: "It waits, then picks up where it left off." },
      { title: ["Safe", "by default."], sub: "Stops on low battery or when the Mac runs hot." },
      { title: ["Your music", "keeps playing."], sub: "Awake while it plays. Sleeps when it stops." },
      { title: ["No agent?", "Go AFK."], sub: "Keep the Mac awake for 30 minutes or all night." },
    ],
    works: "Works with the agents you use",
    worksSub: "Claude Code · Codex · Gemini CLI · Cursor · Aider · and more",
    local: ["Runs on your Mac.", "No account."],
    colors: "Black, white, or any color you like.",
    soon: "Coming soon",
    req: "for macOS · Apple Silicon",
  },
  th: {
    intro: ["คุณสั่งงานใหญ่", "ให้ AI Agent"],
    close: "แล้วก็พับจอ…",
    sleep: "Mac หลับทันที",
    stops: "งานหยุดกลางคัน",
    whatIf: "ถ้าหาก",
    kept: "งานยังเดินต่อล่ะ?",
    tag: "พับจอได้เลย Agent ยังทำงานต่อ",
    strokes: ["หนึ่งขีดบนเมนูบาร์", "ต่อหนึ่ง Agent ที่ทำงานอยู่"],
    panel: ["เห็นทุก Agent", "ว่ากำลังทำอะไร"],
    walk: "พับจอ แล้วไปทำอย่างอื่นได้เลย",
    pill: "จอดับ · งานยังเดินต่อ",
    done: (n: number) => `เสร็จแล้ว ${n} จาก 3 งาน`,
    summary: ["กลับมา", "เจอสรุปงานรอ"],
    summarySub: "ไม่อยู่นานแค่ไหน ทำไปกี่ขั้น เสร็จกี่งาน",
    features: [
      { title: ["Agent", "ต้องการคุณ?"], sub: "ตอบได้จากเมนูบาร์เลย", badge: "รอคุณอยู่" },
      { title: ["โควตา", "หมดกลางทาง?"], sub: "รอจนโควตากลับมา แล้วทำต่อจากจุดเดิม" },
      { title: ["ปลอดภัย", "ตั้งแต่แรก"], sub: "หยุดเองเมื่อแบตต่ำหรือเครื่องร้อน" },
      { title: ["เพลง", "ยังเล่นต่อ"], sub: "ตื่นอยู่ตอนเพลงเล่น หลับเมื่อเพลงหยุด" },
      { title: ["ไม่มี Agent?", "กด Go AFK"], sub: "ให้ Mac ตื่นอยู่ 30 นาที หรือทั้งคืนก็ได้" },
    ],
    works: "ใช้ได้กับ Agent ที่คุณใช้อยู่",
    worksSub: "Claude Code · Codex · Gemini CLI · Cursor · Aider · และอื่นๆ",
    local: ["ทำงานบน Mac ของคุณ", "ไม่ต้องมีบัญชี"],
    colors: "ดำ ขาว หรือสีไหนก็ได้ที่ชอบ",
    soon: "เร็วๆ นี้",
    req: "สำหรับ macOS · Apple Silicon",
  },
};

const AGENTS = ["claude-code", "codex", "gemini-cli", "cursor", "aider", "opencode", "goose", "amp", "qwen", "kiro"];
const FEATURE_SHOTS = ["reply", "limit", "battery", "music", "timer"] as const;
const FEATURE_AT = [29.6, 32.0, 34.4, 36.8, 39.2];
const FEATURE_LEN = 2.4;

const TERMINAL = ['$ claude "refactor the billing module"', "> Reading 42 files", "> Planning the change", "> Editing src/billing/*.ts", "> Running the tests…"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const span = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const win = (t: number, a: number, b: number, fade = 0.25) => span(t, a, a + fade) * (1 - span(t, b - fade, b));
/** Overshooting ease for pops. */
const back = (v: number) => {
  const x = clamp(v);
  const c = 1.7;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

const PANEL = { left: 836, top: 46, width: 318 };
const onDisplay = (u: number, v: number): [number, number, number] => [lerp(-0.15, 0.15, u), lerp(0.197, 0.013, v), lerp(-0.185, -0.118, v)];

// Lid: closes 4.6–5.5 and 20.2–21.0, opens 24.6–25.4.
const lidAt = (t: number) => (t < 13 ? span(t, 4.6, 5.5) : span(t, 20.2, 21.0) * (1 - span(t, 24.6, 25.4)));

type Cue = { t: number; type: string; g: number };
const CUES: Cue[] = [];
const cue = (t: number, type: string, g = 1) => CUES.push({ t, type, g });
cue(0.3, "swell", 0.8);
cue(1.0, "pop", 0.6);
cue(3.4, "whoosh");
cue(3.5, "type", 1.4);
cue(5.45, "lid");
cue(6.4, "glitch");
cue(7.6, "swell_down");
cue(7.9, "blink");
cue(8.8, "whoosh");
cue(10.25, "hit");
cue(10.9, "bell");
cue(13.6, "whoosh");
[14.2, 14.8, 15.4].forEach((t) => cue(t, "pop"));
cue(16.4, "whoosh", 0.7);
cue(20.95, "lid");
[22.3, 23.0, 23.7].forEach((t) => cue(t, "tick"));
cue(23.75, "success");
cue(24.6, "whoosh", 0.8);
cue(26.2, "hit", 0.8);
FEATURE_AT.forEach((t, i) => {
  cue(t, "whoosh");
  if (i === 0) cue(t + 0.35, "alert");
});
cue(41.6, "whoosh");
AGENTS.forEach((_, i) => cue(42.0 + i * 0.12, "blink"));
cue(44.4, "whoosh", 0.7);
cue(45.7, "pop", 0.7);
cue(47.0, "riser_end");
cue(47.05, "hit");
cue(48.0, "bell");
CUES.sort((a, b) => a.t - b.t);

const CSS = `
.pr{position:absolute;inset:0;overflow:hidden;color:#f5f5f7;font-family:var(--font-inter),var(--font-thai),-apple-system,sans-serif;letter-spacing:-0.02em}
.pr *{box-sizing:border-box}
.pr .abs{position:absolute}
.pr .bg{inset:0;background:radial-gradient(70% 62% at 50% 40%,#1c1c24 0%,#0b0b10 55%,#040406 100%)}
.pr .blob{width:1100px;height:1100px;border-radius:50%;filter:blur(120px);opacity:0}
.pr .line{position:absolute;left:0;right:0;text-align:center;white-space:nowrap;font-weight:600}
.pr .w{display:inline-block;will-change:transform,filter,opacity}
.pr .glow{text-shadow:0 0 40px rgba(255,255,255,.35),0 0 90px rgba(140,150,255,.25)}
.pr .grad{background:linear-gradient(180deg,#fff 20%,#a9b4ff 120%);-webkit-background-clip:text;background-clip:text;color:transparent}
.pr .warm{background:linear-gradient(180deg,#fff 0%,#ffc993 110%);-webkit-background-clip:text;background-clip:text;color:transparent}
.pr .glow .grad,.pr .glow .warm{text-shadow:none}
.pr .red{color:#ff6a5f;text-shadow:0 0 40px rgba(255,70,60,.45)}
.pr .card{border-radius:34px;overflow:hidden;background:#111114;box-shadow:0 60px 120px rgba(0,0,0,.6),0 0 0 1.5px rgba(255,255,255,.1),0 0 120px rgba(150,160,255,.18)}
.pr .card img{display:block;width:100%}
.pr .ppill{display:flex;white-space:nowrap;gap:16px;align-items:center;border-radius:999px;background:rgba(10,10,14,.9);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12),0 20px 60px rgba(0,0,0,.5);font-weight:600}
.pr .sub{color:rgba(255,255,255,.68);font-weight:500;letter-spacing:-0.01em}
`;

function words(text: string, cls = "") {
  return text
    .split(" ")
    .map((w) => `<span class="w ${cls}">${w}</span>`)
    .join(" ");
}

function load(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = src;
  });
}

export function PromoRender() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const l: Lang = params.get("lang") === "th" ? "th" : "en";
    const c = COPY[l];
    const dict = dicts[l];
    let mac: MacScene | null = null;
    let disposed = false;

    const el = root.current!;
    const big = l === "th" ? 104 : 112;
    const f = c.features;
    el.innerHTML = `
      <style>${CSS}</style>
      <div class="abs blob" data-b1 style="left:-200px;top:-300px;background:radial-gradient(#5b4bff,transparent 70%)"></div>
      <div class="abs blob" data-b2 style="right:-250px;bottom:-350px;background:radial-gradient(#ff8a3c,transparent 70%)"></div>
      <div class="line glow" data-k="intro0" style="top:390px;font-size:${big * 0.62}px;font-weight:500;color:rgba(255,255,255,.8)">${words(c.intro[0])}</div>
      <div class="line glow" data-k="intro1" style="top:480px;font-size:${big * 1.15}px">${words(c.intro[1], "grad")}</div>
      <div class="line glow" data-k="close" style="top:70px;font-size:64px">${words(c.close)}</div>
      <div class="line glow" data-k="sleep" style="top:70px;font-size:64px">${words(c.sleep)}</div>
      <div class="line" data-k="stops" style="top:160px;font-size:72px">${words(c.stops, "red")}</div>
      <div class="line glow" data-k="whatIf" style="top:420px;font-size:${big * 1.3}px;font-weight:500">${words(c.whatIf)}</div>
      <div class="line glow" data-k="kept" style="top:420px;font-size:${big * 1.3}px">${words(c.kept, "grad")}</div>
      <div class="abs" data-icon style="left:810px;top:250px;width:300px;height:300px">
        <div class="abs" data-halo style="inset:-260px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.28),rgba(140,150,255,.12) 35%,transparent 65%)"></div>
        <img src="/img/promo/icon.png" style="position:absolute;inset:0;width:100%;height:100%" alt="">
      </div>
      <div class="line glow" data-k="name" style="top:590px;font-size:120px;font-weight:700">${words("AFK Pug")}</div>
      <div class="line sub" data-k="tag" style="top:760px;font-size:46px">${words(c.tag)}</div>
      <div class="abs" data-k="strokes" style="left:120px;top:770px;font-size:62px;font-weight:600;line-height:1.15">
        <div class="glow">${words(c.strokes[0])}</div><div class="glow">${words(c.strokes[1], "grad")}</div>
      </div>
      <div class="abs" data-k="panel" style="left:1150px;top:400px;font-size:76px;font-weight:600;line-height:1.12">
        <div class="glow">${words(c.panel[0])}</div><div class="glow">${words(c.panel[1], "grad")}</div>
      </div>
      <div class="line glow" data-k="walk" style="top:70px;font-size:64px">${words(c.walk)}</div>
      <div class="abs ppill" data-pill style="left:50%;top:200px;transform:translateX(-50%);padding:20px 34px;font-size:34px">
        <span data-live style="width:14px;height:14px;border-radius:50%;background:#62d98e;box-shadow:0 0 20px #62d98e"></span>
        <span>${c.pill}</span><span style="opacity:.4">|</span><span data-done></span>
        <i data-dot style="width:14px;height:14px;border-radius:50%"></i><i data-dot style="width:14px;height:14px;border-radius:50%"></i><i data-dot style="width:14px;height:14px;border-radius:50%"></i>
      </div>
      <div class="abs" data-scard style="left:250px;top:70px;width:470px;perspective:1600px">
        <div class="card" data-tilt><img src="/img/${l}/away.png" alt=""></div>
      </div>
      <div class="abs" data-k="summary" style="left:880px;top:360px;font-size:${big}px;font-weight:600;line-height:1.08">
        <div class="glow">${words(c.summary[0])}</div><div class="glow">${words(c.summary[1], "warm")}</div>
        <div class="sub" style="font-size:40px;margin-top:34px">${words(c.summarySub)}</div>
      </div>
      ${f
        .map((ft, i) => {
          const left = i % 2 === 0;
          const shot = FEATURE_SHOTS[i] === "reply" ? `/img/promo/reply-${l}.png` : `/img/${l}/${FEATURE_SHOTS[i]}.png`;
          const crop = FEATURE_SHOTS[i] === "reply" ? "height:860px;" : "";
          return `
        <div class="abs" data-fcard="${i}" style="${left ? "left:260px" : "right:260px"};top:${i === 0 ? 190 : 100}px;width:470px;perspective:1600px">
          ${ft.badge ? `<div class="abs ppill" data-badge style="left:50%;top:-110px;padding:14px 30px;font-size:38px;background:#e5241b;box-shadow:0 0 60px rgba(255,50,40,.6);white-space:nowrap"><svg width="30" height="30" viewBox="0 0 32 32"><path d="M9 26 L16 7 L23 26" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${ft.badge}</div>` : ""}
          <div class="card" data-tilt style="${crop}"><img src="${shot}" alt=""></div>
        </div>
        <div class="abs" data-ftext="${i}" style="${left ? "left:880px" : "left:180px"};top:${i === 0 ? 380 : 360}px;font-size:${big}px;font-weight:600;line-height:1.08;width:860px">
          <div class="glow">${words(ft.title[0])}</div><div class="glow">${words(ft.title[1], i % 2 ? "warm" : "grad")}</div>
          <div class="sub" style="font-size:40px;margin-top:34px">${words(ft.sub)}</div>
        </div>`;
        })
        .join("")}
      <div class="line glow" data-k="works" style="top:300px;font-size:82px">${words(c.works)}</div>
      <div class="abs" data-logos style="left:0;right:0;top:500px;display:flex;justify-content:center;gap:40px">
        ${AGENTS.map((a) => `<div data-logo style="width:120px;height:120px;border-radius:30px;background:#f4f4f6;display:grid;place-items:center;box-shadow:0 20px 50px rgba(0,0,0,.5),0 0 60px rgba(150,160,255,.2)"><img src="/img/agents/${a}.svg" style="width:72px;height:72px" alt=""></div>`).join("")}
      </div>
      <div class="line sub" data-k="worksSub" style="top:700px;font-size:38px">${words(c.worksSub)}</div>
      <div class="line glow" data-k="local0" style="top:330px;font-size:${big}px">${words(c.local[0])}</div>
      <div class="line glow" data-k="local1" style="top:470px;font-size:${big}px">${words(c.local[1], "grad")}</div>
      <div class="line glow" data-k="colors" style="top:380px;font-size:80px">${words(c.colors)}</div>
      <div class="abs" data-swatches style="left:0;right:0;top:560px;display:flex;justify-content:center;gap:34px">
        ${["#0e0e10", "#f4f4f6", "#ff8a3c", "#5b6bff", "#2fd3a6", "#ff5fa8", "#ffd24a"].map((s) => `<i data-sw style="width:86px;height:86px;border-radius:50%;background:${s};box-shadow:0 0 0 2px rgba(255,255,255,.25),0 0 50px ${s}88"></i>`).join("")}
      </div>
      <div class="line glow" data-k="endName" style="top:560px;font-size:110px;font-weight:700">${words("AFK Pug")}</div>
      <div class="line" data-k="soon" style="top:700px;font-size:76px;font-weight:600">${words(c.soon, "warm")}</div>
      <div class="line sub" data-k="req" style="top:830px;font-size:34px">${words(c.req)}</div>
      <div class="abs" data-veil style="inset:0;background:linear-gradient(270deg,rgba(4,4,6,.85) 0%,rgba(4,4,6,.5) 35%,rgba(4,4,6,0) 55%);opacity:0"></div>
      <div class="abs" data-fade style="inset:0;background:#000;opacity:0"></div>
    `;
    const q = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const qa = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(el.querySelectorAll<T>(s));

    /** Word-by-word reveal between a and b: each word rises out of a blur, then all blur away. */
    const reveal = (key: string, a: number, b: number, t: number, stagger = 0.07) => {
      const box = q(`[data-k="${key}"]`) ?? q(`[data-ftext="${key}"]`);
      const out = 1 - span(t, b - 0.35, b);
      const visible = t > a - 0.01 && t < b + 0.01;
      box.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      box.querySelectorAll<HTMLElement>(".w").forEach((w, i) => {
        const k = span(t, a + i * stagger, a + i * stagger + 0.45);
        const o = k * out;
        w.style.opacity = String(o);
        w.style.filter = `blur(${(1 - k) * 16 + (1 - out) * 12}px)`;
        w.style.transform = `translateY(${(1 - k) * 34 - (1 - out) * 16}px)`;
      });
    };

    (async () => {
      const [{ MacScene }, screen] = await Promise.all([import("@/lib/mac3d/scene"), import("@/lib/mac3d/screen")]);
      document.documentElement.lang = l;
      await document.fonts.ready;
      screen.adoptDocumentFonts();
      const shotNames = ["working", "away"] as const;
      const shots = await Promise.all(shotNames.map((n) => load(`/img/${l}/${n}.png`)));
      await Promise.all(qa<HTMLImageElement>("img").map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
      mac = new MacScene(canvas.current!, { pixelRatio: Number(params.get("scale") || 1), preserveDrawingBuffer: true });
      mac.setSize(PROMO.width, PROMO.height);
      await mac.load("/models/macbook-pro-14.glb");
      if (disposed) return;

      const { DESIGN_W, DESIGN_H } = screen;
      const ctx = mac.screenCanvas.getContext("2d")!;
      const s = mac.screenCanvas.width / DESIGN_W;

      const paint = (t: number) => {
        ctx.save();
        ctx.setTransform(s, 0, 0, s, 0, 0);
        screen.wallpaper(ctx);
        screen.dock(ctx);
        // terminal
        const typed = t < 13 ? Math.floor(clamp((t - 3.4) / 1.2) * 5) : 5;
        screen.shadow(ctx, 60, 30, 0.6);
        screen.fill(ctx, "rgba(16,17,20,0.94)", () => screen.rr(ctx, 60, 90, 640, 260, 14));
        screen.noShadow(ctx);
        ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
          ctx.beginPath();
          ctx.arc(82 + i * 22, 112, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        });
        TERMINAL.forEach((line, i) => {
          if (i < typed) screen.text(ctx, line, 86, 168 + i * 34, screen.font(400, 18, true), i === 0 ? "#fff" : "rgba(255,255,255,0.78)");
        });
        if (t > 4.5 && Math.floor(t * 2.2) % 2 === 0) ctx.fillRect(86, 168 + typed * 34 - 16, 10, 20);

        // the app panel
        const layers: [HTMLImageElement, number][] = [
          [shots[0], win(t, 16.3, 19.9, 0.3)],
          [shots[1], win(t, 25.2, 27, 0.3)],
        ];
        for (const [img, o] of layers) {
          if (o <= 0.01) continue;
          ctx.save();
          ctx.globalAlpha = o;
          screen.shadow(ctx, 60, 24, 0.7);
          screen.fill(ctx, "#141416", () => screen.rr(ctx, PANEL.left, PANEL.top, PANEL.width, DESIGN_H - PANEL.top - 10, 16));
          screen.noShadow(ctx);
          ctx.beginPath();
          ctx.roundRect(PANEL.left, PANEL.top, PANEL.width, DESIGN_H - PANEL.top - 10, 16);
          ctx.clip();
          ctx.drawImage(img, PANEL.left, PANEL.top, PANEL.width, (img.height / img.width) * PANEL.width);
          ctx.restore();
        }

        // menu bar, with today's A: a stroke beside it for each agent
        screen.menuBar(ctx, { t: dict, after: true, tick: 0 });
        const ax = screen.menuA.x;
        const strokes = t < 13 ? 2 : t < 14.2 ? 0 : t < 14.8 ? 1 : t < 15.4 ? 2 : 3;
        for (let i = 1; i <= strokes; i++) {
          const at = [14.2, 14.8, 15.4][i - 1];
          const pop = t > 13 && t < 16 ? back((t - at) / 0.3) : 1;
          const dx = 7.5 * i;
          ctx.save();
          ctx.translate(ax + dx + 2.7, 19);
          ctx.scale(pop, pop);
          ctx.beginPath();
          ctx.moveTo(-2.7, -6.3);
          ctx.lineTo(2.7, 6.3);
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }
        // a soft highlight around the A while the camera is on it
        const hl = win(t, 13.9, 16.4, 0.4);
        if (hl > 0.01) {
          const g = ctx.createRadialGradient(ax + 12, 19, 0, ax + 12, 19, 46);
          g.addColorStop(0, `rgba(255,255,255,${0.18 * hl})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(ax - 40, 0, 104, 40);
        }
        ctx.restore();
        mac!.screenChanged();
      };

      const frame = (t: number) => {
        // ── 3D
        const macOn = Math.max(win(t, 3.3, 7.8, 0.45), win(t, 13.6, 26.6, 0.45));
        canvas.current!.style.opacity = String(macOn);
        if (macOn > 0.001) {
          const lid = lidAt(t);
          const drift = Math.sin(t * 0.45) * 3;
          const wide: Pose = {
            lid,
            elevation: lerp(13, 32, smooth(lid)),
            azimuth: lerp(-8, -24, smooth(lid)) + drift,
            zoom: lerp(1.12, 1.02, lid) - (t < 13 ? 0.05 * span(t, 3.3, 7.8) : 0),
            target: [0, lerp(0.08, 0.01, smooth(lid)), 0],
            screen: 1 - span(lid, 0.25, 0.75),
          };
          const menuK = span(t, 13.6, 14.1) * (1 - span(t, 16.2, 16.9));
          const panelK = span(t, 16.4, 17.0) * (1 - span(t, 19.3, 20.0)) + span(t, 25.4, 26.2);
          const menuPose = { elevation: 6, azimuth: -10 + drift * 0.3, zoom: 0.26, target: onDisplay(screen.menuA.x / DESIGN_W + 0.01, 0.02) };
          const panelPose = { elevation: 7, azimuth: -9 + drift * 0.3, zoom: 0.62, target: onDisplay((PANEL.left + PANEL.width / 2) / DESIGN_W + 0.2, 0.42) };
          const mix = (base: number, m: number, p: number) => lerp(lerp(base, m, menuK), p, panelK);
          mac!.setPose({
            lid,
            elevation: mix(wide.elevation, menuPose.elevation, panelPose.elevation),
            azimuth: mix(wide.azimuth, menuPose.azimuth, panelPose.azimuth),
            zoom: mix(wide.zoom, menuPose.zoom, panelPose.zoom),
            target: [0, 1, 2].map((i) => mix(wide.target[i], menuPose.target[i], panelPose.target[i])) as [number, number, number],
            screen: wide.screen,
          });
          paint(t);
          mac!.render();
        }

        // ── background glows
        const glow = Math.max(win(t, 26, 47, 0.6) * 0.55, win(t, 7.8, 13.6, 0.5) * 0.3, span(t, 47, 48) * 0.45);
        q("[data-b1]").style.opacity = String(glow);
        q("[data-b1]").style.transform = `translate(${Math.sin(t * 0.3) * 160}px,${Math.cos(t * 0.23) * 90}px)`;
        q("[data-b2]").style.opacity = String(glow * 0.8);
        q("[data-b2]").style.transform = `translate(${Math.cos(t * 0.27) * 150}px,${Math.sin(t * 0.21) * 110}px)`;

        // ── 1 · intro
        reveal("intro0", 0.3, 3.3, t);
        reveal("intro1", 1.0, 3.3, t, 0.1);
        // ── 2 · the lid closes and the work stops
        reveal("close", 3.6, 5.5, t);
        reveal("sleep", 5.6, 7.7, t);
        reveal("stops", 6.4, 7.7, t);
        // ── 3 · what if
        reveal("whatIf", 7.9, 8.85, t);
        reveal("kept", 8.8, 10.15, t, 0.09);
        // ── 4 · the icon
        const ic = q("[data-icon]");
        const icIn = span(t, 10.2, 10.9);
        const icOut = 1 - span(t, 13.2, 13.6);
        ic.style.opacity = String(icIn * icOut);
        ic.style.transform = `scale(${lerp(0.55, 1, back((t - 10.2) / 0.75))}) translateY(${(1 - icOut) * -30}px)`;
        ic.style.filter = `blur(${(1 - icIn) * 20}px)`;
        q("[data-halo]").style.opacity = String(0.6 + 0.4 * Math.sin((t - 10.2) * 2.2));
        reveal("name", 10.9, 13.6, t, 0.12);
        reveal("tag", 11.5, 13.6, t, 0.05);
        // ── 5 · menu bar and panel
        reveal("strokes", 14.0, 16.3, t, 0.05);
        reveal("panel", 16.8, 19.6, t, 0.06);
        q("[data-veil]").style.opacity = String(win(t, 16.6, 19.7, 0.4));
        // ── 6 · walk away
        reveal("walk", 20.0, 22.0, t);
        const pill = q("[data-pill]");
        const pillOn = win(t, 21.2, 24.6, 0.35);
        pill.style.opacity = String(pillOn);
        pill.style.transform = `translateX(-50%) translateY(${(1 - span(t, 21.2, 21.6)) * 30}px)`;
        const done = t < 22.3 ? 0 : t < 23.0 ? 1 : t < 23.7 ? 2 : 3;
        q("[data-done]").textContent = c.done(done);
        q("[data-live]").style.opacity = String(0.55 + 0.45 * Math.sin(t * 5));
        qa("[data-dot]").forEach((d, i) => (d.style.background = i < done ? "#62d98e" : "rgba(255,255,255,0.2)"));

        // ── 7 · summary card
        const tiltCard = (box: HTMLElement, a: number, b: number, fromLeft: boolean) => {
          const kin = span(t, a, a + 0.55);
          const kout = span(t, b - 0.4, b);
          const on = t > a - 0.01 && t < b + 0.01;
          box.style.visibility = on ? "visible" : "hidden";
          if (!on) return;
          const dir = fromLeft ? -1 : 1;
          const card = box.querySelector<HTMLElement>("[data-tilt]")!;
          box.style.opacity = String(kin * (1 - kout));
          card.style.transform = `translateX(${dir * (1 - kin) * 260 - dir * kout * 120}px) translateY(${Math.sin((t - a) * 1.4) * 8}px) rotateY(${dir * -(1 - kin) * 38 + dir * 9 + dir * kout * 14}deg) rotateX(${4 - (t - a) * 0.6}deg) scale(${lerp(0.86, 1, kin)})`;
          card.style.filter = `blur(${(1 - kin) * 12 + kout * 10}px)`;
        };
        tiltCard(q("[data-scard]"), 26.2, 29.6, true);
        reveal("summary", 26.5, 29.6, t, 0.06);

        // ── 8 · features
        FEATURE_AT.forEach((a, i) => {
          tiltCard(q(`[data-fcard="${i}"]`), a, a + FEATURE_LEN, i % 2 === 0);
          reveal(String(i), a + 0.2, a + FEATURE_LEN, t, 0.05);
        });
        const badge = q("[data-badge]");
        const bk = back((t - FEATURE_AT[0] - 0.35) / 0.4);
        badge.style.transform = `translateX(-50%) scale(${t < FEATURE_AT[0] + 0.35 ? 0 : bk})`;

        // ── 9 · agents
        reveal("works", 41.6, 44.4, t, 0.06);
        const logosOut = 1 - span(t, 44.0, 44.4);
        qa("[data-logo]").forEach((g, i) => {
          const k = back((t - 42.0 - i * 0.12) / 0.45);
          const on = t > 42.0 + i * 0.12;
          g.style.opacity = String(on ? Math.min(1, k) * logosOut : 0);
          g.style.transform = `scale(${on ? k : 0}) translateY(${Math.sin(t * 2 + i) * 6}px)`;
        });
        reveal("worksSub", 42.6, 44.4, t, 0.04);
        // ── 10 · local, colors
        reveal("local0", 44.5, 45.75, t);
        reveal("local1", 44.8, 45.75, t);
        reveal("colors", 45.7, 47.0, t, 0.05);
        const swOut = 1 - span(t, 46.7, 47.0);
        qa("[data-sw]").forEach((sw, i) => {
          const at = 45.9 + i * 0.07;
          const k = t < at ? 0 : back((t - at) / 0.35);
          sw.style.transform = `scale(${k * swOut})`;
        });
        // ── 11 · end card
        const endIn = span(t, 47.05, 47.8);
        const ic2 = t > 47 ? endIn : ic.style.opacity === "" ? 0 : Number(ic.style.opacity);
        if (t > 47) {
          ic.style.opacity = String(ic2);
          ic.style.transform = `translateY(-40px) scale(${lerp(0.6, 0.82, back((t - 47.05) / 0.8))})`;
          ic.style.filter = `blur(${(1 - endIn) * 20}px)`;
          q("[data-halo]").style.opacity = String(0.7 + 0.3 * Math.sin((t - 47) * 2));
        }
        reveal("endName", 47.5, PROMO.duration + 1, t, 0.12);
        reveal("soon", 48.0, PROMO.duration + 1, t, 0.12);
        reveal("req", 48.6, PROMO.duration + 1, t, 0.05);
        q("[data-fade]").style.opacity = String(span(t, PROMO.duration - 0.6, PROMO.duration));
      };

      const w = window as unknown as { __frame: (t: number) => void; __ready: boolean; DUR: number; CUES: Cue[] };
      w.__frame = frame;
      w.DUR = PROMO.duration;
      w.CUES = CUES;
      frame(0);
      w.__ready = true;
    })();
    return () => {
      disposed = true;
      mac?.dispose();
    };
  }, []);

  return (
    <div className="relative overflow-hidden" style={{ width: PROMO.width, height: PROMO.height, background: "radial-gradient(70% 62% at 50% 40%,#1c1c24 0%,#0b0b10 55%,#040406 100%)" }}>
      <canvas ref={canvas} className="absolute inset-0" style={{ width: PROMO.width, height: PROMO.height, opacity: 0 }} />
      <div ref={root} className="pr" />
    </div>
  );
}
