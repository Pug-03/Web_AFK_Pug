import type { Metadata } from "next";
import type { Dict } from "./i18n";
import { site } from "./site";

/** Title, description, canonical URL and the other language's URL for one page. */
export function meta(t: Dict, path: string, title?: string, description?: string): Metadata {
  const en = path;
  const th = `/th${path === "/" ? "/" : path}`;
  return {
    metadataBase: new URL(site.url),
    title: title ? `${title} · AFK Pug` : t.meta.title,
    description: description ?? t.meta.description,
    alternates: {
      canonical: t.lang === "en" ? en : th,
      languages: { en, th, "x-default": en },
    },
    icons: { icon: "/img/icon.png", apple: "/img/icon.png" },
    openGraph: {
      type: "website",
      siteName: "AFK Pug",
      title: title ?? t.meta.title,
      description: description ?? t.meta.description,
      locale: t.lang === "th" ? "th_TH" : "en_US",
      images: [{ url: `/img/${t.lang}/hero.png`, width: 2160, height: 1320 }],
    },
    twitter: { card: "summary_large_image" },
  };
}
