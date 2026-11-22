// Renders the AFK Pug README demo on the real MacBook model (the site's /render page) and writes
// docs/demo-{en,th}.mp4 and .avif into the app repo, plus public/video/demo-*.mp4 for this site.
// Every frame is a pure function of time, so the video is the same on every run.
// Needs: `pnpm build` first, Google Chrome, and ffmpeg with libsvtav1 (Homebrew's has it).
// Usage: node scripts/readme-demo.mjs [en|th] [--app "../AFK Pug"] [--fps 60]
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const langs = args.filter((a) => a === "en" || a === "th");
const APP = resolve(opt("--app", "../AFK Pug"));
const FPS = Number(opt("--fps", 60));
const WIDTH = 1280,
  HEIGHT = 720,
  DURATION = 13.5,
  SCALE = 2;
const VIDEO_WIDTH = 1920,
  AVIF_WIDTH = 1600;
const OUT = resolve("out");

const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find(existsSync);
if (!chrome) throw new Error("Chrome not found; set CHROME_PATH");
if (!existsSync(join(OUT, "render/index.html"))) throw new Error("Run `pnpm build` first: out/render/ is missing");
if (!existsSync(join(APP, "docs"))) throw new Error(`App repo not found at ${APP}; pass --app <path>`);

// A tiny static server for out/.
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer((req, res) => {
  let path = join(OUT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!path.startsWith(OUT) || !existsSync(path)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(readFileSync(path));
}).listen(0);
const port = server.address().port;

/** Scales, converts with the BT.709 matrix and tags the stream to match, so browsers show the colors as rendered. */
const toVideo = (width) => `scale=${width}:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv`;

const browser = await chromium.launch({ executablePath: chrome, args: ["--use-angle=metal", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
try {
  for (const lang of langs.length ? langs : ["en", "th"]) {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE });
    page.on("pageerror", (e) => console.error("page error:", e.message));
    await page.goto(`http://localhost:${port}/render/?lang=${lang}&scale=${SCALE}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 60_000 });
    const tmp = mkdtempSync(join(tmpdir(), "afkpug-demo-"));
    const total = Math.round(DURATION * FPS);
    for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.__frame(t), i / FPS);
      writeFileSync(join(tmp, `f${String(i).padStart(5, "0")}.png`), await page.screenshot({ type: "png" }));
      if (i % FPS === 0) process.stdout.write(`\r${lang}: ${Math.round((i / total) * 100)}%`);
    }
    process.stdout.write(`\r${lang}: encoding…\n`);
    const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(tmp, "f%05d.png")];
    const mp4 = join(APP, `docs/demo-${lang}.mp4`);
    const avif = join(APP, `docs/demo-${lang}.avif`);
    execFileSync("ffmpeg", [...input, "-vf", toVideo(VIDEO_WIDTH), "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-movflags", "+faststart", mp4]);
    // GitHub only plays repo media inline as an image; an AVIF is real AV1 video at 60 fps.
    execFileSync("ffmpeg", [...input, "-vf", toVideo(AVIF_WIDTH), "-c:v", "libsvtav1", "-crf", "30", "-preset", "4", "-g", "300", "-loop", "0", avif]);
    copyFileSync(mp4, resolve(`public/video/demo-${lang}.mp4`));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(tmp, `f${String(Math.round(2.4 * FPS)).padStart(5, "0")}.png`), "-vf", `scale=${VIDEO_WIDTH}:-2`, "-q:v", "3", resolve(`public/img/${lang}/demo-poster.jpg`)]);
    rmSync(tmp, { recursive: true, force: true });
    await page.close();
    console.log(`${mp4}\n${avif}`);
  }
} finally {
  await browser.close();
  server.close();
}
