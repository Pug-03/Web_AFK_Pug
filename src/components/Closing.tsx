import Link from "next/link";
import type { Dict } from "@/lib/i18n";
import { GetButtons } from "./Buttons";
import { CopyButton } from "./CopyButton";
import { Chart, Cloud, User } from "./Icons";
import { Reveal } from "./Reveal";

const privacyIcons = [User, Chart, Cloud];

export function Privacy({ t }: { t: Dict }) {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">
            {t.privacy.title[0]} <span className="text-black/40">{t.privacy.title[1]}</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {t.privacy.items.map((it, i) => {
            const Icon = privacyIcons[i];
            return (
              <Reveal key={it.title} delay={i * 80}>
                <div className="h-full rounded-[26px] bg-white p-8 ring-1 ring-black/5">
                  <Icon width={34} height={34} strokeWidth={1.6} />
                  <p className="mt-8 text-[18px] leading-snug">
                    <strong className="font-semibold">{it.title}</strong> <span className="text-black/55">{it.body}</span>
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-8">
          <Link href={`${t.base}/privacy/`} className="text-[15px] font-medium text-[#0a66d8] hover:underline">
            {t.footer.links.privacy} →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

const commands = [
  { cmd: "afkpug run -- npm run build", note: "# keep awake while it runs" },
  { cmd: "afkpug hold --for 1h30m --reason deploy", note: "# up to 24h" },
  { cmd: "afkpug status", note: "# every hold, with time left" },
  { cmd: 'open "afkpug://start?minutes=90"', note: "# from Shortcuts or Raycast" },
];

export function Developers({ t }: { t: Dict }) {
  const all = commands.map((c) => c.cmd).join("\n");
  return (
    <section className="bg-paper pb-24 sm:pb-32">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="headline text-4xl sm:text-5xl">{t.dev.title}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-black/55">{t.dev.lead}</p>
        </Reveal>
        <Reveal delay={100}>
          <div className="overflow-hidden rounded-[22px] bg-[#0f1012] text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-xs text-white/40">zsh</span>
              <CopyButton text={all} label={t.pages.download.copy} done={t.pages.download.copied} className="ml-auto" />
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-7">
              {commands.map((c) => (
                <div key={c.cmd}>
                  <span className="text-work">$</span> {c.cmd} <span className="text-white/35">{c.note}</span>
                </div>
              ))}
            </pre>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta({ t }: { t: Dict }) {
  return (
    <section className="bg-paper pt-8 pb-12">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        <Reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/icon.png" alt="" width={96} height={96} className="animate-float mx-auto size-24 drop-shadow-[0_20px_30px_rgba(0,0,0,0.25)]" />
        </Reveal>
        <Reveal delay={80}>
          <h2 className="display mt-8 text-[clamp(2.4rem,6vw,4.4rem)]">{t.cta.title}</h2>
          <p className="mt-4 text-[17px] text-black/55">{t.cta.lead}</p>
        </Reveal>
        <Reveal delay={160} className="mt-9">
          <GetButtons t={t} tone="dark" />
          <p className="mt-4 text-[13px] text-black/40">
            {t.hero.req} ·{" "}
            <Link href={`${t.base}/download/`} className="underline-offset-2 hover:underline">
              {t.cta.guide}
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
