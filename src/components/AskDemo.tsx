"use client";

import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { Chevron } from "./AppMark";
import { Check, Hand, Chat, Undo, Shield } from "./Icons";
import { Reveal } from "./Reveal";

/**
 * A working replica of the reply card in the app: picking an option only selects it,
 * and nothing is sent until "Send reply". The answer then appears in the agent's chat.
 */
export function AskDemo({ t }: { t: Dict }) {
  const a = t.ask;
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [typed, setTyped] = useState(0);
  const pending = selected ?? draft.trim();
  const valid = pending.length > 0;

  const send = () => {
    if (!valid) return;
    setSent(pending);
    setTyped(0);
  };
  const reset = () => {
    setSent(null);
    setSelected(null);
    setDraft("");
  };

  // The agent "types" its follow-up after the answer lands.
  const follow = sent ? (t.lang === "th" ? `รับทราบ ใช้ ${sent} นะครับ กำลังตั้งค่าต่อ…` : `Got it, going with ${sent}. Setting it up now…`) : "";
  useEffect(() => {
    if (!sent || typed >= follow.length) return;
    const id = setTimeout(() => setTyped((n) => n + 1), 22);
    return () => clearTimeout(id);
  }, [sent, typed, follow.length]);

  const icons = [Hand, Undo, Shield];

  return (
    <section id="ask" className="scroll-mt-20 bg-night py-24 text-white sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          <p className="text-[13px] font-semibold tracking-wide text-wait">{a.eyebrow}</p>
          <h2 className="headline mt-4 text-4xl sm:text-6xl">
            {a.title[0]}
            <br />
            <span className="text-white/45">{a.title[1]}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-white/60">{a.lead}</p>
        </Reveal>

        <Reveal delay={120} className="mt-14">
          <div className="relative mx-auto grid max-w-5xl gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            {/* The agent's terminal */}
            <div className="order-2 overflow-hidden rounded-[22px] bg-[#0f1012] ring-1 ring-white/10 lg:order-1">
              <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.03] px-4 py-3">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
                <span className="ml-3 text-xs text-white/40">website — claude</span>
              </div>
              <div className="min-h-[300px] space-y-4 p-5 font-mono text-[13px] leading-relaxed">
                <p className="text-white/40">&gt; Add a sign-up service for the store</p>
                <p className="text-white/75">
                  <span className="text-work">●</span> {t.lang === "th" ? "กำลังสร้างโครง service ใหม่…" : "Scaffolding the new service…"}
                </p>
                <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  <p className="text-white/45">afkpug · ask_user</p>
                  <p className="mt-1 text-white/90">{a.question}</p>
                  {!sent && <p className="mt-2 text-wait">{t.lang === "th" ? "⧗ รอคำตอบใน AFK Pug…" : "⧗ Waiting for your answer in AFK Pug…"}</p>}
                </div>
                {sent && (
                  <>
                    <div className="animate-pop flex justify-end">
                      <p className="max-w-[80%] rounded-2xl rounded-br-md bg-white px-3.5 py-2 font-sans text-[14px] text-ink">{sent}</p>
                    </div>
                    <p className="text-white/75">
                      <span className="text-work">●</span> {follow.slice(0, typed)}
                      {typed < follow.length && <span className="animate-breathe">▍</span>}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* The menu bar and the AFK Pug reply card */}
            <div className="order-1 lg:order-2">
              <div className="mb-3 flex items-center justify-end gap-3 rounded-2xl bg-white/[0.05] px-4 py-2 text-[13px] ring-1 ring-white/10">
                {sent ? (
                  <Chevron size={14} className="animate-breathe" />
                ) : (
                  <span className="animate-blink-badge flex items-center gap-1.5 rounded-md bg-warn px-2 py-0.5 text-xs font-semibold">
                    <Chevron size={10} />
                    Needs you
                  </span>
                )}
                <span className="text-white/60 tabular-nums">Fri 17:55</span>
              </div>

              <div className="rounded-[22px] bg-panel p-4 ring-1 ring-white/10">
                {sent ? (
                  <div className="animate-pop flex min-h-[262px] flex-col items-center justify-center rounded-2xl bg-card p-6 text-center">
                    <span className="grid size-12 place-items-center rounded-full bg-work/15 text-work">
                      <Check width={22} height={22} />
                    </span>
                    <p className="mt-4 font-semibold">{a.sentTitle}</p>
                    <p className="mt-1 text-sm text-white/55">{a.sentBody}</p>
                    <button type="button" onClick={reset} className="pill pill-ghost mt-6 !py-2 !text-sm">
                      {a.again}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-card p-4">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="relative flex size-2">
                        <span className="animate-ping-dot absolute inset-0 rounded-full bg-wait" />
                        <span className="relative size-2 rounded-full bg-wait" />
                      </span>
                      <span className="font-semibold text-wait">{a.waiting}</span>
                      <span className="ml-auto text-white/45">{a.client}</span>
                    </div>
                    <p className="mt-2.5 text-[15px] leading-snug">{a.question}</p>
                    <div className="mt-3.5 flex flex-col gap-2" role="radiogroup" aria-label={a.question}>
                      {a.options.map((o) => {
                        const on = selected === o;
                        return (
                          <button
                            key={o}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => {
                              setSelected(on ? null : o);
                              if (!on) setDraft("");
                            }}
                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] transition ${
                              on ? "bg-white/[0.14] font-semibold ring-1 ring-white/40" : "bg-white/[0.06] hover:bg-white/[0.1]"
                            }`}
                          >
                            <span className={`grid size-4 shrink-0 place-items-center rounded-full ring-[1.5px] ${on ? "bg-white ring-white" : "ring-white/40"}`}>
                              {on && <span className="size-1.5 rounded-full bg-ink" />}
                            </span>
                            {o}
                          </button>
                        );
                      })}
                    </div>
                    <form
                      className="mt-3 flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        send();
                      }}
                    >
                      <input
                        value={draft}
                        onChange={(e) => {
                          setDraft(e.target.value);
                          if (e.target.value) setSelected(null);
                        }}
                        placeholder={a.placeholder}
                        aria-label={a.placeholder}
                        maxLength={200}
                        className="min-w-0 flex-1 rounded-lg bg-black/40 px-3 py-2 text-[14px] text-white ring-1 ring-white/10 outline-none placeholder:text-white/35 focus:ring-white/40"
                      />
                      <button
                        type="submit"
                        disabled={!valid}
                        className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink transition enabled:hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        {a.send}
                      </button>
                    </form>
                    <p className="mt-2.5 text-[12px] text-white/40">{a.pickFirst}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-3">
          {a.points.map((pt, i) => {
            const Icon = [icons[0], Chat, icons[2]][i];
            return (
              <Reveal key={pt.title} delay={i * 80}>
                <Icon width={28} height={28} />
                <p className="mt-4 text-[16px] leading-snug">
                  <strong className="font-semibold">{pt.title}</strong> <span className="text-white/55">{pt.body}</span>
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
