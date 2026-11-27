import type { Dict } from "../i18n";

/**
 * Draws what's on the MacBook's display into a 2D canvas, which the 3D model shows as its
 * screen texture. Laid out on a 1180 × 766 grid: the 14-inch display's shape, with the UI a little larger than
 * life so it reads at web sizes.
 */
export const DESIGN_W = 1180;
export const DESIGN_H = 766;

export type ScreenState = {
  t: Dict;
  /** false: agents working. true: back from away, with the summary. */
  after: boolean;
  /** Advances the agents' steps. */
  tick: number;
  /** 0…1 extra light on the panel, for the README demo's zoom. */
  focus?: number;
};

type Ctx = CanvasRenderingContext2D;

let fonts = { sans: "-apple-system, BlinkMacSystemFont, sans-serif", mono: "ui-monospace, Menlo, monospace" };

/** Use the page's own fonts (Inter + Noto Sans Thai from next/font) so the screen matches the site. */
export function adoptDocumentFonts() {
  if (typeof document === "undefined") return;
  const family = getComputedStyle(document.body).fontFamily;
  if (family) fonts = { ...fonts, sans: family };
}

export const font = (weight: number, size: number, mono = false) => `${weight} ${size}px ${mono ? fonts.mono : fonts.sans}`;

export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

export function fill(c: Ctx, style: string | CanvasGradient, path: () => void) {
  path();
  c.fillStyle = style;
  c.fill();
}

export function text(c: Ctx, s: string, x: number, y: number, f: string, color: string, align: CanvasTextAlign = "left") {
  c.font = f;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillText(s, x, y);
}

export function shadow(c: Ctx, blur: number, y: number, alpha: number) {
  c.shadowColor = `rgba(0,0,0,${alpha})`;
  c.shadowBlur = blur;
  c.shadowOffsetY = y;
}
export const noShadow = (c: Ctx) => shadow(c, 0, 0, 0);

export function wallpaper(c: Ctx) {
  c.save();
  c.scale(DESIGN_W / 1512, DESIGN_H / 982);
  const g = c.createLinearGradient(0, 0, 900, 982);
  g.addColorStop(0, "#0b0f2a");
  g.addColorStop(0.4, "#151b4c");
  g.addColorStop(0.65, "#2b1d66");
  g.addColorStop(1, "#0b0a1d");
  c.fillStyle = g;
  c.fillRect(0, 0, 1512, 982);
  const blob = (x: number, y: number, r: number, color: string) => {
    const b = c.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, color);
    b.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = b;
    c.fillRect(0, 0, 1512, 982);
  };
  blob(260, 1050, 820, "rgba(59,91,255,0.55)");
  blob(1400, -80, 760, "rgba(155,61,255,0.5)");
  blob(760, 560, 520, "rgba(255,95,168,0.14)");
  // folded waves
  const wave = (d: string, a: string, b: string) => {
    const lg = c.createLinearGradient(0, 380, 0, DESIGN_H);
    lg.addColorStop(0, a);
    lg.addColorStop(1, b);
    c.fillStyle = lg;
    c.fill(new Path2D(d));
  };
  wave("M0 640 C 300 520, 520 760, 820 620 S 1300 430, 1512 520 L1512 982 L0 982 Z", "rgba(125,140,255,0.32)", "rgba(43,26,107,0)");
  wave("M0 770 C 360 650, 640 910, 980 770 S 1380 650, 1512 710 L1512 982 L0 982 Z", "rgba(197,139,255,0.26)", "rgba(26,20,80,0)");
  c.restore();
}

const APPLE = new Path2D(
  "M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z",
);

export function chevron(c: Ctx, x: number, y: number, s: number, color: string, width = 2.2) {
  c.beginPath();
  c.moveTo(x - s * 0.36, y + s * 0.42);
  c.lineTo(x, y - s * 0.42);
  c.lineTo(x + s * 0.36, y + s * 0.42);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}

/** Where the AFK Pug "A" was last drawn in the menu bar, in design units. The README demo's cursor aims at it. */
export const menuA = { x: 0, y: 19 };

export function menuBar(c: Ctx, s: ScreenState) {
  c.fillStyle = "rgba(0,0,0,0.28)";
  c.fillRect(0, 0, DESIGN_W, 38);
  c.save();
  c.translate(24, 9);
  c.scale(0.042, 0.042);
  c.fillStyle = "#fff";
  c.fill(APPLE);
  c.restore();
  let x = 60;
  for (const [i, m] of ["Terminal", "Shell", "Edit", "View", "Window"].entries()) {
    text(c, m, x, 25, font(i ? 400 : 600, 15), i ? "rgba(255,255,255,0.88)" : "#fff");
    c.font = font(i ? 400 : 600, 15);
    x += c.measureText(m).width + 26;
  }
  // right side, from the clock leftwards
  const clock = s.t.lang === "th" ? "ศ. 17:55" : "Fri 5:55 PM";
  c.font = font(500, 15);
  let r = DESIGN_W - 22;
  text(c, clock, r, 25, font(500, 15), "#fff", "right");
  r -= c.measureText(clock).width + 26;
  // search
  c.beginPath();
  c.arc(r - 9, 17, 6, 0, Math.PI * 2);
  c.moveTo(r - 4.5, 21.5);
  c.lineTo(r, 26);
  c.strokeStyle = "#fff";
  c.lineWidth = 2;
  c.stroke();
  r -= 40;
  // battery
  rr(c, r - 30, 12, 26, 13, 3.5);
  c.strokeStyle = "rgba(255,255,255,0.55)";
  c.lineWidth = 1.4;
  c.stroke();
  fill(c, "#fff", () => rr(c, r - 28, 14, 18, 9, 2));
  fill(c, "rgba(255,255,255,0.55)", () => rr(c, r - 3, 16.5, 2.4, 4, 1));
  text(c, "86%", r - 36, 24, font(500, 13), "#fff", "right");
  r -= 90;
  // wifi
  c.lineWidth = 2.2;
  c.strokeStyle = "#fff";
  for (const k of [10, 6.5, 3]) {
    c.beginPath();
    c.arc(r - 10, 25, k, Math.PI * 1.22, Math.PI * 1.78);
    c.stroke();
  }
  r -= 44;
  // the AFK Pug A: one stroke beside it for each agent working (as in the app), the plain A once they are done
  const strokes = s.after ? 0 : 2;
  const size = 19;
  const k = size / 32;
  const width = size * (32 + 8 * strokes) / 32;
  const left = r - width - 2;
  menuA.x = left + width / 2;
  if (strokes) fill(c, "rgba(255,255,255,0.18)", () => rr(c, left - 7, 7, width + 14, 24, 6));
  c.save();
  c.translate(left, 19 - size / 2);
  c.scale(k, k);
  c.strokeStyle = "#fff";
  c.lineWidth = 4.6;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(6, 26.5);
  c.lineTo(16, 5.5);
  c.lineTo(26, 26.5);
  for (let i = 1; i <= strokes; i++) {
    c.moveTo(16 + 8 * i, 5.5);
    c.lineTo(26 + 8 * i, 26.5);
  }
  c.stroke();
  c.restore();
}

function terminal(c: Ctx, s: ScreenState) {
  const p = s.t.story.panel;
  const x = 60,
    y = 90,
    w = 610,
    h = 330;
  shadow(c, 60, 30, 0.6);
  fill(c, "rgba(16,17,20,0.94)", () => rr(c, x, y, w, h, 14));
  noShadow(c);
  c.strokeStyle = "rgba(255,255,255,0.12)";
  c.lineWidth = 1;
  rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 14);
  c.stroke();
  fill(c, "rgba(255,255,255,0.04)", () => rr(c, x, y, w, 44, [14, 14, 0, 0]));
  ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
    c.beginPath();
    c.arc(x + 22 + i * 22, y + 22, 6.5, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  });
  text(c, "billing-api — claude", x + w / 2, y + 28, font(500, 14), "rgba(255,255,255,0.45)", "center");

  const m = (weight = 400) => font(weight, 17, true);
  let ly = y + 86;
  const line = (parts: [string, string][]) => {
    let lx = x + 26;
    for (const [str, col] of parts) {
      text(c, str, lx, ly, m(), col);
      c.font = m();
      lx += c.measureText(str).width;
    }
    ly += 28;
  };
  line([
    ["✻ ", "#d97757"],
    ["Claude Code ", "rgba(255,255,255,0.92)"],
    ["~/billing-api", "rgba(255,255,255,0.38)"],
  ]);
  line([["> Fix the failing payment tests", "rgba(255,255,255,0.5)"]]);
  const steps = p.rows[0].steps;
  const shown = s.after ? 3 : (s.tick % 4) + 1;
  steps.slice(0, Math.min(shown, 3)).forEach((st, i) => {
    const done = s.after || i < shown - 1;
    line([
      [done ? "✓ " : "● ", done ? "#34c759" : "#ffc233"],
      [st, "rgba(255,255,255,0.82)"],
    ]);
  });
  if (s.after) line([[`✓ ${p.done}`, "#34c759"]]);
  else
    fill(c, "rgba(255,255,255,0.55)", () => {
      c.beginPath();
      c.rect(x + 26, ly - 18, 10, 22);
    });
}

function panel(c: Ctx, s: ScreenState) {
  const p = s.t.story.panel;
  const x = DESIGN_W - 466,
    y = 46,
    w = 440;
  const h = s.after ? 560 : 612;
  shadow(c, 70, 30, 0.7);
  fill(c, "rgba(20,20,22,0.96)", () => rr(c, x, y, w, h, 18));
  noShadow(c);
  c.strokeStyle = "rgba(255,255,255,0.12)";
  rr(c, x + 0.5, y + 0.5, w - 1, h - 1, 18);
  c.stroke();
  if (s.focus) {
    c.strokeStyle = `rgba(255,255,255,${0.35 * s.focus})`;
    c.lineWidth = 2;
    rr(c, x - 1, y - 1, w + 2, h + 2, 19);
    c.stroke();
  }

  const px = x + 24;
  let py = y + 24;
  // header
  fill(c, "rgba(255,255,255,0.08)", () => rr(c, px, py, 44, 44, 11));
  chevron(c, px + 22, py + 22, 20, "#fff", 2.6);
  text(c, "AFK Pug", px + 58, py + 19, font(600, 16), "#fff");
  c.beginPath();
  c.arc(px + 62, py + 34, 3.6, 0, Math.PI * 2);
  c.fillStyle = s.after ? "rgba(255,255,255,0.45)" : "#34c759";
  c.fill();
  text(c, s.after ? p.idle : p.watching, px + 72, py + 39, font(400, 13), "rgba(255,255,255,0.55)");
  // gear
  c.beginPath();
  c.arc(x + w - 34, py + 22, 7, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,255,255,0.45)";
  c.lineWidth = 1.8;
  c.stroke();

  py += 106;
  text(c, s.after ? "2:00:00" : p.agents, px, py, font(300, 54), s.after ? "rgba(255,255,255,0.55)" : "#fff");
  py += 30;
  text(c, s.after ? p.timerSub : p.agentsSub, px, py, font(400, 14), "rgba(255,255,255,0.55)");

  // durations
  py += 22;
  const sw = w - 48;
  fill(c, "rgba(255,255,255,0.06)", () => rr(c, px, py, sw, 38, 11));
  const seg = (sw - 8) / 6;
  p.segments.forEach((g, i) => {
    if (i === 2) fill(c, "rgba(255,255,255,0.13)", () => rr(c, px + 4 + seg * i, py + 4, seg, 30, 8));
    text(c, g, px + 4 + seg * i + seg / 2, py + 24, font(i === 2 ? 600 : 400, 13), i === 2 ? "#fff" : "rgba(255,255,255,0.8)", "center");
  });
  py += 52;
  fill(c, "#ececee", () => rr(c, px, py, sw, 42, 11));
  text(c, p.go, px + sw / 2, py + 27, font(600, 15), "#0b0b0c", "center");
  py += 58;

  if (s.after) {
    fill(c, "rgba(255,255,255,0.06)", () => rr(c, px, py, sw, 92, 14));
    text(c, p.away, px + 16, py + 28, font(600, 14), "#fff");
    const col = (sw - 32) / 4;
    p.stats.forEach(([v, l], i) => {
      text(c, v, px + 16 + col * i, py + 60, font(600, 17), "#fff");
      text(c, l, px + 16 + col * i, py + 78, font(400, 11.5), "rgba(255,255,255,0.5)");
    });
    py += 108;
  }

  // agent mode row
  text(c, "✦", px + 4, py + 22, font(400, 14), "rgba(255,255,255,0.5)");
  text(c, p.mode, px + 30, py + 16, font(600, 15), "#fff");
  text(c, s.after ? p.modeIdle : p.modeSub, px + 30, py + 36, font(400, 13), "rgba(255,255,255,0.5)");
  fill(c, "#fff", () => rr(c, px + sw - 42, py + 6, 42, 24, 12));
  c.beginPath();
  c.arc(px + sw - 15, py + 18, 9, 0, Math.PI * 2);
  c.fillStyle = "#1c1c1e";
  c.fill();
  py += 50;

  if (!s.after) {
    p.rows.forEach((r, i) => {
      const waiting = i === 1 && s.tick % 6 >= 4;
      const rx = px + 30;
      c.beginPath();
      c.arc(rx + 3, py + 11, 3.6, 0, Math.PI * 2);
      c.fillStyle = waiting ? "#ffc233" : "#34c759";
      c.fill();
      text(c, r.name, rx + 14, py + 16, font(600, 15), "#fff");
      c.font = font(600, 15);
      text(c, p.justStarted, rx + 22 + c.measureText(r.name).width, py + 16, font(400, 12.5), "rgba(255,255,255,0.4)");
      text(c, r.task, rx + 14, py + 36, font(400, 13), "rgba(255,255,255,0.85)");
      text(c, waiting ? s.t.ask.waiting : r.steps[(s.tick + i) % r.steps.length], rx + 14, py + 54, font(400, 12.5), waiting ? "#ffc233" : "rgba(255,255,255,0.45)");
      py += 72;
    });
  }

  // footer
  py = y + h - 34;
  c.fillStyle = "rgba(255,255,255,0.06)";
  c.fillRect(px, py - 14, sw, 1);
  const foot = `86%    ${p.cool}    ${s.after ? p.lidSleeps : p.lidRuns}`;
  text(c, foot, px, py + 8, font(400, 12.5), "rgba(255,255,255,0.5)");
  text(c, p.quit, px + sw, py + 8, font(400, 12.5), "rgba(255,255,255,0.5)", "right");
}

const DOCK = [
  ["#5ac8fa", "#1f6fe5"],
  ["#ffffff", "#d9e6ff"],
  ["#3a3a3c", "#111111"],
  ["#3aa0ff", "#0065c8"],
  ["#ffb340", "#ff6a00"],
  ["#4ade80", "#0a8f3a"],
  ["#232326", "#121214"],
];

export function dock(c: Ctx) {
  const n = DOCK.length,
    size = 62,
    gap = 10;
  const w = n * size + (n - 1) * gap + 24;
  const x = (DESIGN_W - w) / 2,
    y = DESIGN_H - 92;
  fill(c, "rgba(255,255,255,0.16)", () => rr(c, x, y, w, size + 22, 24));
  c.strokeStyle = "rgba(255,255,255,0.22)";
  c.lineWidth = 1;
  rr(c, x + 0.5, y + 0.5, w - 1, size + 21, 24);
  c.stroke();
  DOCK.forEach(([a, b], i) => {
    const ix = x + 12 + i * (size + gap),
      iy = y + 11;
    const g = c.createLinearGradient(0, iy, 0, iy + size);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    shadow(c, 12, 5, 0.35);
    fill(c, g, () => rr(c, ix, iy, size, size, 15));
    noShadow(c);
    if (i === 1) {
      c.beginPath();
      c.arc(ix + size / 2, iy + size / 2, 20, 0, Math.PI * 2);
      c.strokeStyle = "rgba(31,111,229,0.85)";
      c.lineWidth = 3;
      c.stroke();
    }
    if (i === 2) text(c, ">_", ix + size / 2, iy + 39, font(700, 18, true), "#fff", "center");
    if (i === 3) text(c, "</>", ix + size / 2, iy + 39, font(700, 17, true), "#fff", "center");
    if (i === 6) {
      // the new app icon: a glowing white A on graphite
      c.save();
      c.shadowColor = "rgba(255,255,255,0.85)";
      c.shadowBlur = 14;
      chevron(c, ix + size / 2, iy + size / 2, 26, "#fff", 3.6);
      c.restore();
      chevron(c, ix + size / 2, iy + size / 2, 26, "#fff", 3.6);
      c.strokeStyle = "rgba(255,255,255,0.14)";
      c.lineWidth = 1;
      rr(c, ix + 0.5, iy + 0.5, size - 1, size - 1, 15);
      c.stroke();
    }
    if (i === 2 || i === 6) {
      c.beginPath();
      c.arc(ix + size / 2, y + size + 18, 2.6, 0, Math.PI * 2);
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.fill();
    }
  });
}

/** Paints the whole display. `canvas` can be any size with the 1512 × 982 aspect. */
export function drawScreen(canvas: HTMLCanvasElement | OffscreenCanvas, s: ScreenState) {
  const c = canvas.getContext("2d") as Ctx | null;
  if (!c) return;
  c.save();
  c.setTransform(canvas.width / DESIGN_W, 0, 0, canvas.height / DESIGN_H, 0, 0);
  wallpaper(c);
  dock(c);
  terminal(c, s);
  panel(c, s);
  menuBar(c, s);
  c.restore();
}
