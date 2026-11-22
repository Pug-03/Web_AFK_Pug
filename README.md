# AFK Pug website

The site for [AFK Pug](https://github.com/Pug-03/AFK_Pug): a home page with a scroll-driven lid-closing story, a working
copy of the menu bar reply card, and download, changelog, support and privacy pages. English at `/`, Thai at `/th/`.

Next.js (App Router, static export) + Tailwind CSS 4. No backend, no cookies, no analytics.

## Run it

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # writes the static site to out/
pnpm start        # serves out/
```

## Settings

Copy `.env.example` to `.env.local`. Every value is optional:

| Variable | What it does |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The site's public address, for canonical and share links |
| `NEXT_PUBLIC_DOWNLOAD_URL` | Where "Download for Mac" points. Default: the latest GitHub release's `AFK-Pug.zip` |
| `NEXT_PUBLIC_SUPPORT_URL` | A checkout or tip page. When set, "Support $5" replaces "Star on GitHub" |
| `NEXT_PUBLIC_SUPPORT_PRICE` | The price shown on that button |

## After an app release

```sh
pnpm sync && pnpm build
```

`pnpm sync` copies `../AFK Pug/CHANGELOG.md` into `content/`. The version in the nav, the hero badge, the download page
and the changelog page all come from the newest entry in that file.

## Where things are

| Path | What |
|---|---|
| `src/lib/i18n.ts` | All English and Thai text |
| `src/lib/site.ts` | Links and settings |
| `src/views/pages.tsx` | Every page, built from the components |
| `src/components/LidStory.tsx` | The MacBook that closes and opens as you scroll |
| `src/lib/mac3d/scene.ts` | Loads the 3D MacBook with three.js and poses the lid and camera |
| `src/lib/mac3d/screen.ts` | Draws the MacBook's screen (wallpaper, menu bar, panel) on a canvas used as its texture |
| `src/components/AskDemo.tsx` | The reply card: pick, then confirm with Send reply |
| `public/models/macbook-pro-14.glb` | The MacBook model, compressed (meshopt, WebP textures, about 1.2 MB) |
| `src/app/(render)/render` | A hidden page (`noindex`) that draws one frame of the README demo for `scripts/readme-demo.mjs` |
| `public/img`, `public/video` | App screens copied from the app's `docs/`, and the rendered demo |
| `public/img/agents` | Agent logos for "Works with your agents": [Lobe Icons](https://github.com/lobehub/lobe-icons) (MIT), and Aider's own site icon. Each logo belongs to its owner |

## The 3D MacBook

The model is [MacBook Pro 14-inch M5](https://sketchfab.com/3d-models/macbook-pro-14-inch-m5-652a992f4f244122ae251f9cbb81da1e) by Apple User on Sketchfab, under the Sketchfab Free
Standard license. Check that license before you publish: it forbids redistributing the model file, and serving the GLB
to visitors may count. The built-in wallpaper texture was swapped for a 4 × 4 placeholder because the screen is drawn
by `screen.ts`.

If three.js or the model fails to load, the story falls back to `public/img/hero.png`.

## The demo video

The demo on the home page and at the top of the app's README is rendered from the same model, frame by frame, in
headless Chrome. It needs Google Chrome and ffmpeg with libsvtav1 (Homebrew's ffmpeg has it).

```sh
pnpm build
node scripts/readme-demo.mjs en      # and: th
```

This writes `../AFK Pug/docs/demo-{en,th}.mp4` and `.avif`, plus `public/video/demo-*.mp4` and
`public/img/{en,th}/demo-poster.jpg`. Options: `--app <path to the app repo>`, `--fps <n>` (default 60).

## Deploy

`out/` is plain HTML, CSS and JS. Upload it to any static host, or import the folder on Vercel, Netlify or Cloudflare
Pages with `pnpm build` as the build command and `out` as the output directory.

`out/render/` is only for making the demo video. It is `noindex` and nothing links to it; delete it from `out/` before
uploading if you don't want it public.
