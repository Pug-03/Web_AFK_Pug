import type { Dict } from "@/lib/i18n";
import { Reveal } from "./Reveal";
import { Bolt, Leaf, Monitor, Moon } from "./Icons";

const icons = [Monitor, Moon, Bolt, Leaf];

export function Facts({ t }: { t: Dict }) {
  return (
    <section id="features" className="scroll-mt-20 bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">{t.facts.title}</h2>
        </Reveal>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.facts.items.map((f, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={f.title} delay={i * 70}>
                <Icon width={30} height={30} className="text-ink" />
                <p className="mt-5 text-[17px] leading-snug">
                  <strong className="font-semibold">{f.title}</strong> <span className="text-black/55">{f.body}</span>
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Demo({ t }: { t: Dict }) {
  return (
    <section className="bg-paper pb-24 sm:pb-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="overflow-hidden rounded-[28px] bg-black shadow-[0_40px_80px_-40px_rgba(0,0,0,0.5)] ring-1 ring-black/5">
            <video
              className="block aspect-video h-auto w-full"
              src={`/video/demo-${t.lang}.mp4`}
              poster={`/img/${t.lang}/demo-poster.jpg`}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={t.story.steps.map((s) => s.title).join(" ")}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
