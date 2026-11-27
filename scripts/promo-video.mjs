// Renders the long "coming soon" promo (the /promo render page) to an MP4 with its own soundtrack.
// Every frame is a pure function of time, so the video is the same on every run.
// Needs: `pnpm build` first, Google Chrome, ffmpeg, python3 with numpy.
// Usage: node scripts/promo-video.mjs [en|th] [--out ~/Downloads/AFK-Pug-Promo] [--fps 60] [--at 1.2,5,9]
//   --at renders only those times as JPEGs, for checking frames.
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const langs = args.filter((a) => a === "en" || a === "th");
const OUTDIR = resolve(opt("--out", join(homedir(), "Downloads/AFK-Pug-Promo")).replace(/^~/, homedir()));
const FPS = Number(opt("--fps", 60));
const AT = opt("--at", "")
  .split(",")
  .filter(Boolean)
  .map(Number);
const WIDTH = 1920,
  HEIGHT = 1080,
  WORKERS = Number(opt("--workers", 4));
const OUT = resolve("out");

const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find(existsSync);
if (!existsSync(join(OUT, "render/promo/index.html"))) throw new Error("Run `pnpm build` first: out/render/promo/ is missing");

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer((req, res) => {
  let path = join(OUT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!path.startsWith(OUT) || !existsSync(path)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(readFileSync(path));
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ executablePath: chrome, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
try {
  for (const lang of langs.length ? langs : ["en", "th"]) {
    const L = lang.toUpperCase();
    const dir = join(OUTDIR, L);
    mkdirSync(dir, { recursive: true });
    const open = async () => {
      const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
      page.on("pageerror", (e) => console.error("page error:", e.message));
      await page.goto(`http://localhost:${port}/render/promo/?lang=${lang}`);
      await page.waitForFunction(() => window.__ready === true, null, { timeout: 120_000 });
      return page;
    };
    if (AT.length) {
      const page = await open();
      for (const t of AT) {
        await page.evaluate((x) => window.__frame(x), t);
        await page.screenshot({ path: join(dir, `still-${String(t).padStart(5, "0")}.jpg`), type: "jpeg", quality: 90 });
      }
      await page.close();
      console.log(`stills in ${dir}`);
      continue;
    }
    const tmp = mkdtempSync(join(tmpdir(), "afkpug-promo-"));
    const first = await open();
    const { dur, cues } = await first.evaluate(() => ({ dur: window.DUR, cues: window.CUES }));
    writeFileSync(join(tmp, "cues.json"), JSON.stringify({ dur, cues }));
    const total = Math.round(dur * FPS);
    let doneCount = 0;
    const work = async (page, k) => {
      for (let i = k; i < total; i += WORKERS) {
        await page.evaluate((t) => window.__frame(t), i / FPS);
        writeFileSync(join(tmp, `f${String(i).padStart(5, "0")}.jpg`), await page.screenshot({ type: "jpeg", quality: 94 }));
        if (++doneCount % FPS === 0) process.stdout.write(`\r${lang}: ${Math.round((doneCount / total) * 100)}%`);
      }
      await page.close();
    };
    const pages = [first, ...(await Promise.all(Array.from({ length: WORKERS - 1 }, open)))];
    await Promise.all(pages.map((p, k) => work(p, k)));
    process.stdout.write(`\r${lang}: soundtrack…\n`);
    execFileSync("python3", [resolve("scripts/promo-audio.py"), join(tmp, "cues.json"), join(tmp, "audio.wav"), "7"], { stdio: "inherit" });
    const mp4 = join(dir, `AFK-Pug-Promo-${L}.mp4`);
    execFileSync("ffmpeg", [
      "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(tmp, "f%05d.jpg"), "-i", join(tmp, "audio.wav"),
      "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
      "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", mp4,
    ]);
    rmSync(tmp, { recursive: true, force: true });
    console.log(mp4);
  }
} finally {
  await browser.close();
  server.close();
}
