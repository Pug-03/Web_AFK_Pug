import { Chevron } from "./AppMark";
import { Battery, Search, Wifi } from "./Icons";

export type MenuState = "working" | "waiting" | "idle";

/** A macOS menu bar with the AFK Pug "A". It breathes while agents work and shows a red badge while one waits. */
export function MenuBar({ state = "working", count = 2, app = "Terminal", compact = false }: { state?: MenuState; count?: number; app?: string; compact?: boolean }) {
  const h = compact ? "h-[7%] min-h-4 text-[clamp(5px,1.05vw,12px)]" : "h-8 text-[13px]";
  return (
    <div className={`relative flex w-full items-center gap-[1.6em] bg-black/35 px-[1.2em] text-white backdrop-blur-md ${h}`}>
      <span className="font-semibold">{app}</span>
      <span className="hidden text-white/85 sm:inline">Shell</span>
      <span className="hidden text-white/85 sm:inline">Edit</span>
      <span className="hidden text-white/85 md:inline">View</span>
      <span className="ml-auto flex items-center gap-[1.2em]">
        <span className="relative flex items-center gap-[0.35em]">
          {state === "waiting" ? (
            <span className="animate-blink-badge flex items-center gap-[0.3em] rounded-[0.4em] bg-warn px-[0.45em] py-[0.08em] text-[0.85em] font-semibold">
              <Chevron size={10} className="size-[1em]" />
              Needs you
            </span>
          ) : (
            <>
              <Chevron size={14} className={`size-[1.15em] ${state === "working" ? "animate-breathe" : "opacity-90"}`} />
              {state === "working" && <span className="text-[0.92em] font-medium tabular-nums">{count}</span>}
            </>
          )}
        </span>
        <Wifi width={14} height={14} className="size-[1.15em]" />
        <Battery width={20} height={14} className="h-[1.15em] w-[1.5em]" />
        <Search width={13} height={13} className="hidden size-[1.05em] sm:block" />
        <span className="tabular-nums">Fri 17:55</span>
      </span>
    </div>
  );
}
