import type { ReactNode } from "react";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import type { Dict } from "@/lib/i18n";
import { latestRelease } from "@/lib/changelog";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import "../app/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const thai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai", display: "swap" });

/** The <html> document shared by the English and Thai root layouts. */
export function Shell({ t, children }: { t: Dict; children: ReactNode }) {
  return (
    <html lang={t.lang} className={`${inter.variable} ${thai.variable}`}>
      <body className="bg-paper font-sans text-ink">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a href="#main" className="sr-only z-[60] rounded-full bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t.skip}
        </a>
        {children}
        <Footer t={t} />
      </body>
    </html>
  );
}

/** Each page renders its own Nav so the language switch can point at the same page. */
export function PageNav({ t, path }: { t: Dict; path: string }) {
  return <Nav t={t} version={latestRelease().version} path={path} />;
}
