import type { Dict } from "@/lib/i18n";
import { Reveal } from "./Reveal";

/** The app's menu bar glyph, drawn in a 32-unit box like the app does: an open A, one extra stroke per agent. */
function Glyph({ strokes = 0, color = "currentColor", scale = 2.4 }: { strokes?: number; color?: string; scale?: number }) {
  const w = 32 + 8 * strokes;
  return (
    <svg width={w * scale} height={32 * scale} viewBox={`0 0 ${w} 32`} fill="none" stroke={color} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 26.5 16 5.5 26 26.5" />
      {Array.from({ length: strokes }, (_, i) => (
        <path key={i} d={`M${16 + 8 * (i + 1)} 5.5 ${26 + 8 * (i + 1)} 26.5`} />
      ))}
    </svg>
  );
}

function Picture({ kind }: { kind: string }) {
  if (kind === "strokes")
    return (
      <div className="flex items-end gap-3">
        {[1, 2, 3].map((n) => (
          <Glyph key={n} strokes={n} scale={1.2} />
        ))}
      </div>
    );
  if (kind === "ring")
    return (
      <svg width="86" height="86" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="15" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.2" />
        <circle cx="18" cy="18" r="15" transform="rotate(-90 18 18)" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="94.2" strokeDashoffset="34" />
        <path d="M12.6 24.2 18 12.8 23.4 24.2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (kind === "badge")
    return (
      <div className="flex h-[58px] animate-pulse items-center gap-2 rounded-[12px] bg-[#e5141f] px-4 text-[28px] font-semibold text-white motion-reduce:animate-none">
        <Glyph color="#fff" scale={1.3} />
        <span className="-ml-1">2</span>
      </div>
    );
  return <Glyph />;
}

export function IconGuide({ t }: { t: Dict }) {
  const g = t.icon;
  return (
    <section id="icon" className="scroll-mt-20 bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">
            {g.title[0]} <span className="text-black/45">{g.title[1]}</span>
          </h2>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-black/55">{g.lead}</p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {g.items.map((item, i) => (
            <Reveal key={item.kind} delay={i * 70}>
              <div className="flex h-full min-w-0 flex-col rounded-[22px] bg-night p-6 text-white">
                <div className="flex h-[100px] items-center">
                  <Picture kind={item.kind} />
                </div>
                <p className="mt-4 text-[17px] leading-snug">
                  <strong className="font-semibold">{item.title}</strong> <span className="text-white/60">{item.body}</span>
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
