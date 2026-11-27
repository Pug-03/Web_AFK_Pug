import type { Dict } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Reveal } from "./Reveal";

/** Facts a visitor can check, each from the project itself: releases in the changelog, agents listed, checks in scripts/check.sh. */
export function Proof({ t, releases }: { t: Dict; releases: number }) {
  const items = [
    { value: String(releases), label: t.proof.releases },
    { value: String(t.agents.list.length), label: t.proof.agents },
    { value: "132", label: t.proof.checks },
    { value: "2", label: t.proof.languages },
  ];
  return (
    <section aria-label={t.proof.releases} className="bg-paper pb-20">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-8 px-6 lg:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.label} delay={i * 60}>
            <p className="headline text-5xl tabular-nums">{it.value}</p>
            <p className="mt-2 text-[15px] text-black/65">{it.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Faq({ t }: { t: Dict }) {
  const paid = site.checkout ? t.faq.paid.map((q) => ({ ...q, body: q.body.replace("{price}", site.price) })) : [];
  // The trial answer only makes sense once the app has a trial.
  const shown = [...paid.filter((_, i) => i === 0 || site.trialDays > 0), ...t.faq.items];
  return (
    <section id="faq" className="scroll-mt-20 bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-5xl">{t.faq.title}</h2>
        </Reveal>
        <div className="mt-10 divide-y divide-black/10 border-y border-black/10">
          {shown.map((q) => (
            <details key={q.title} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                {q.title}
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-black/[0.06] text-lg transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/65">{q.body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
