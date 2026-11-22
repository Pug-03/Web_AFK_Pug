import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import "../../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "block" });
const thai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai", display: "block" });

// Used only by scripts/readme-demo.mjs to render the README video. Not linked, not indexed.
export const metadata: Metadata = { title: "AFK Pug demo render", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${thai.variable}`}>
      <body className="m-0 bg-black font-sans">{children}</body>
    </html>
  );
}
