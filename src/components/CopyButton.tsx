"use client";

import { useState } from "react";
import { Check, Copy } from "./Icons";

export function CopyButton({ text, label, done, className = "" }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/70 transition hover:bg-white/20 hover:text-white ${className}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
    >
      {copied ? <Check width={12} height={12} /> : <Copy width={12} height={12} />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
