"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { Close, Plus } from "./Icons";

/** "Explore everything AFK Pug does" opens a full-screen sheet of every feature, grouped. */
export function Explore({ t }: { t: Dict }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="pill pill-dark !py-2 !pr-2 !pl-5" aria-haspopup="dialog">
        {t.explore.button}
        <span className="grid size-8 place-items-center rounded-full bg-[#0a84ff]">
          <Plus width={16} height={16} />
        </span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        aria-label={t.explore.title}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="mx-auto my-[4vh] max-w-5xl rounded-[32px] bg-night p-8 text-left text-white ring-1 ring-white/10 sm:p-14">
          <div className="flex items-start justify-between gap-6">
            <h2 className="headline text-3xl sm:text-5xl">{t.explore.title}</h2>
            <button type="button" onClick={() => setOpen(false)} className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label={t.explore.close}>
              <Close width={16} height={16} />
            </button>
          </div>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            {t.explore.groups.map((g) => (
              <div key={g.name}>
                <p className="text-[12px] font-semibold tracking-[0.14em] text-white/40 uppercase">{g.name}</p>
                <ul className="mt-4 space-y-4">
                  {g.items.map((it) => (
                    <li key={it.title}>
                      <p className="font-semibold">{it.title}</p>
                      <p className="text-[15px] text-white/65">{it.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
