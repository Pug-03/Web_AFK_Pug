import type { Dict } from "@/lib/i18n";
import { Reveal } from "./Reveal";
import { Explore } from "./Explore";

/**
 * Each agent's logo, from public/img/agents/. Most come from Lobe Icons (MIT); Aider's is
 * its own site icon. `full` logos are already a square tile, so they fill ours edge to edge.
 */
const logos: Record<string, { file: string; full?: boolean }> = {
  "Claude Code": { file: "claude-code" },
  Codex: { file: "codex", full: true },
  "Gemini CLI": { file: "gemini-cli", full: true },
  Cursor: { file: "cursor" },
  "Kiro CLI": { file: "kiro", full: true },
  "Qwen Code": { file: "qwen" },
  Aider: { file: "aider", full: true },
  OpenCode: { file: "opencode" },
  Amp: { file: "amp" },
  Goose: { file: "goose" },
};

/** The agent's logo in a tile, or its initials for an agent without one. */
function Tile({ name }: { name: string }) {
  const logo = logos[name];
  if (!logo) {
    const initials = name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2);
    return (
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-ink text-[15px] font-bold tracking-tight text-white">
        {initials}
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/agents/${logo.file}.svg`} alt="" width={44} height={44} decoding="async" className={logo.full ? "size-full rounded-[11px]" : "size-9"} />
    </span>
  );
}

export function Agents({ t }: { t: Dict }) {
  const list = t.agents.list;
  return (
    <section id="agents" className="scroll-mt-20 overflow-hidden bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="headline text-4xl sm:text-6xl">{t.agents.title}</h2>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-black/65">{t.agents.lead}</p>
        </Reveal>
      </div>

      {/* Two rows drifting in opposite directions. Duplicated for a seamless loop. */}
      <div className="relative mt-14 space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        {[0, 1].map((row) => (
          <div key={row} className="flex w-max animate-marquee gap-4" style={{ animationDirection: row ? "reverse" : "normal", animationDuration: row ? "48s" : "40s" }}>
            {[...list, ...list].map((a, i) => (
              <div key={`${a.name}-${i}`} className="flex items-center gap-3 rounded-2xl bg-white py-3 pr-6 pl-3 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.3)] ring-1 ring-black/5" aria-hidden={i >= list.length}>
                <Tile name={a.name} />
                <div>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-[13px] text-black/50">{a.how}</p>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-6 text-center">
        <p className="text-[15px] text-black/65">
          {t.agents.anything}
          <code className="rounded-md bg-black/[0.06] px-2 py-1 font-mono text-[13px] text-ink">afkpug run -- your-command</code>
        </p>
        <div className="mt-12">
          <Explore t={t} />
        </div>
      </div>
    </section>
  );
}
