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
| `src/components/AskDemo.tsx` | The reply card: pick, then confirm with Send reply |
| `public/img`, `public/video` | Screens and the demo, copied from the app's `docs/` |

## Deploy

`out/` is plain HTML, CSS and JS. Upload it to any static host, or import the folder on Vercel, Netlify or Cloudflare
Pages with `pnpm build` as the build command and `out` as the output directory.
