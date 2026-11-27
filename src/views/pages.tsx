import type { ReactNode } from "react";
import type { Dict } from "@/lib/i18n";
import { latestRelease, releases, type Inline } from "@/lib/changelog";
import { site } from "@/lib/site";
import { PageNav } from "@/components/Shell";
import { Hero } from "@/components/Hero";
import { LidStory } from "@/components/LidStory";
import { Demo, Facts } from "@/components/Facts";
import { Highlights } from "@/components/Highlights";
import { IconGuide } from "@/components/IconGuide";
import { Faq, Proof } from "@/components/Faq";
import { AskDemo } from "@/components/AskDemo";
import { Agents } from "@/components/Agents";
import { Safety } from "@/components/Safety";
import { Developers, FinalCta, Privacy } from "@/components/Closing";
import { GetButtons } from "@/components/Buttons";
import { CopyButton } from "@/components/CopyButton";
import { Reveal } from "@/components/Reveal";
import { Github } from "@/components/Icons";

export function HomePage({ t }: { t: Dict }) {
  const version = latestRelease().version;
  return (
    <>
      <PageNav t={t} path="/" />
      <main>
        <Hero t={t} version={version} />
        <LidStory t={t} />
        <Facts t={t} />
        <Proof t={t} releases={releases().length} />
        <Demo t={t} />
        <IconGuide t={t} />
        <Highlights t={t} />
        <Agents t={t} />
        <Safety t={t} />
        <Faq t={t} />
        <Privacy t={t} />
        <AskDemo t={t} />
        <Developers t={t} />
        <FinalCta t={t} />
      </main>
    </>
  );
}

function PageHero({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <section id="main" className="relative overflow-hidden bg-night pt-36 pb-20 text-center text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 70% at 50% 0%, rgba(110,120,255,0.2) 0%, transparent 70%)" }} />
      <div className="relative mx-auto max-w-3xl px-6">
        <h1 className="display text-[clamp(2.4rem,6vw,4.6rem)]">{title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-white/60">{lead}</p>
        {children}
      </div>
    </section>
  );
}

function Rich({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) => {
        if (p.code) return <code key={i} className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.88em]">{p.text}</code>;
        if (p.bold) return <strong key={i} className="font-semibold text-ink">{p.text}</strong>;
        if (p.href) return <a key={i} href={p.href} className="text-[#0a66d8] hover:underline" rel="noopener">{p.text}</a>;
        return <span key={i}>{p.text}</span>;
      })}
    </>
  );
}

const date = (iso: string, lang: string) =>
  iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "th" ? "th-TH" : "en-US", { year: "numeric", month: "long", day: "numeric" }) : "";

export function DownloadPage({ t }: { t: Dict }) {
  const d = t.pages.download;
  const rel = latestRelease();
  const quarantine = 'xattr -dr com.apple.quarantine "/Applications/AFK Pug.app"';
  const build = "git clone https://github.com/Pug-03/AFK_Pug.git\ncd AFK_Pug\nscripts/build.sh --install";
  return (
    <>
      <PageNav t={t} path="/download/" />
      <main>
        <PageHero title={d.title} lead={d.lead}>
          <GetButtons t={t} className="mt-9" />
          <dl className="mx-auto mt-8 flex max-w-md justify-center gap-8 text-sm text-white/65">
            <div>
              <dt className="text-white/35">{d.version}</dt>
              <dd className="mt-0.5 font-semibold text-white">{rel.version}</dd>
            </div>
            <div>
              <dt className="text-white/35">{d.released}</dt>
              <dd className="mt-0.5 font-semibold text-white">{date(rel.date, t.lang)}</dd>
            </div>
            <div>
              <dt className="text-white/35">macOS</dt>
              <dd className="mt-0.5 font-semibold text-white">{site.minimumMacOS}+</dd>
            </div>
          </dl>
        </PageHero>

        <section className="bg-paper py-20">
          <div className="mx-auto max-w-4xl px-6">
            <Reveal>
              <div className="rounded-[22px] bg-white p-6 ring-1 ring-black/5">
                <p className="font-semibold">{d.req}</p>
                <p className="mt-1 text-[15px] text-black/60">{d.reqBody}</p>
              </div>
            </Reveal>
            <ol className="mt-10 space-y-6">
              {(site.signed ? d.steps.slice(0, 2) : d.steps).map((s, i) => (
                <Reveal as="li" key={s.title}>
                  <div className="grid items-center gap-6 rounded-[28px] bg-white p-6 ring-1 ring-black/5 sm:grid-cols-[1fr_1.2fr] sm:p-8">
                    <div>
                      <span className="grid size-9 place-items-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
                      <h2 className="mt-4 text-2xl font-bold tracking-tight">{s.title}</h2>
                      <p className="mt-2 text-[15.5px] leading-relaxed text-black/60">{s.body}</p>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/img/${s.img}.png`} alt={s.alt ?? ""} loading="lazy" className="w-full rounded-2xl ring-1 ring-black/5" />
                  </div>
                </Reveal>
              ))}
            </ol>
            <Reveal>
              <p className="mt-10 text-center text-[16px] text-black/60">{d.welcome}</p>
            </Reveal>

            <div className="mt-14 grid gap-4 sm:grid-cols-2">
              {!site.signed && <Terminal title={d.noButton} body={d.noButtonBody} code={quarantine} t={t} />}
              <Terminal title={d.build} body={d.buildBody} code={build} t={t} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function Terminal({ title, body, code, t }: { title: string; body: string; code: string; t: Dict }) {
  return (
    <Reveal>
      <div className="flex h-full flex-col rounded-[22px] bg-white p-6 ring-1 ring-black/5">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-[14.5px] text-black/60">{body}</p>
        <div className="relative mt-4 rounded-xl bg-[#0f1012] p-4 pr-24 text-white">
          <pre className="overflow-x-auto font-mono text-[12.5px] leading-6 whitespace-pre-wrap">{code}</pre>
          <CopyButton text={code} label={t.pages.download.copy} done={t.pages.download.copied} className="absolute top-3 right-3" />
        </div>
      </div>
    </Reveal>
  );
}

export function SupportPage({ t }: { t: Dict }) {
  const s = t.pages.support;
  return (
    <>
      <PageNav t={t} path="/support/" />
      <main>
        <PageHero title={s.title} lead={s.lead}>
          <a href={site.issues} className="pill pill-light mt-8" target="_blank" rel="noopener">
            <Github width={16} height={16} />
            {s.issue}
          </a>
        </PageHero>
        <section className="bg-paper py-20">
          <div className="mx-auto max-w-3xl space-y-3 px-6">
            {s.faq.map((q) => (
              <details key={q.title} className="group rounded-[22px] bg-white ring-1 ring-black/5 open:shadow-[0_20px_40px_-30px_rgba(0,0,0,0.4)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                  {q.title}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-black/[0.06] text-lg leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="-mt-2 px-6 pb-6 text-[15.5px] leading-relaxed text-black/60">{q.body}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export function PrivacyPage({ t }: { t: Dict }) {
  const p = t.pages.privacy;
  return (
    <>
      <PageNav t={t} path="/privacy/" />
      <main>
        <PageHero title={p.title} lead={p.lead} />
        <section className="bg-paper py-20">
          <div className="mx-auto grid max-w-4xl gap-4 px-6 sm:grid-cols-2">
            {p.sections.map((s, i) => (
              <Reveal key={s.title} delay={(i % 2) * 70}>
                <div className="h-full rounded-[22px] bg-white p-7 ring-1 ring-black/5">
                  <h2 className="text-lg font-semibold">{s.title}</h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-black/60">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export function ChangelogPage({ t }: { t: Dict }) {
  const c = t.pages.changelog;
  const list = releases();
  return (
    <>
      <PageNav t={t} path="/changelog/" />
      <main>
        <PageHero title={c.title} lead={c.lead}>
          <a href={`${site.repo}/releases`} className="pill pill-ghost mt-8" target="_blank" rel="noopener">
            <Github width={16} height={16} />
            {c.all}
          </a>
        </PageHero>
        <section className="bg-paper py-20">
          <div className="mx-auto max-w-4xl px-6">
            <ol className="relative space-y-14 border-l border-black/10 pl-8 sm:pl-12">
              {list.map((r, i) => (
                <li key={r.version} id={`v${r.version}`} className="relative scroll-mt-24">
                  <span className={`absolute top-2 -left-[38.5px] size-3 rounded-full ring-4 ring-paper sm:-left-[54.5px] ${i === 0 ? "bg-work" : "bg-black/25"}`} />
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h2 className="text-3xl font-bold tracking-tight">{r.version}</h2>
                    <time dateTime={r.date} className="text-sm text-black/45">
                      {date(r.date, t.lang)}
                    </time>
                    {i === 0 && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">Latest</span>}
                  </div>
                  <div className="mt-5 space-y-6">
                    {r.groups.map((g) => (
                      <div key={g.title} className="rounded-[22px] bg-white p-6 ring-1 ring-black/5">
                        <p className="text-[12px] font-semibold tracking-[0.12em] text-black/40 uppercase">{g.title}</p>
                        <ul className="mt-3 space-y-3 text-[15px] leading-relaxed text-black/65">
                          {g.items.map((it, j) => (
                            <li key={j} className="flex gap-3">
                              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-black/30" />
                              <span>
                                <Rich parts={it} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </>
  );
}
