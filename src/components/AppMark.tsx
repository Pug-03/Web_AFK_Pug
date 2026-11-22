/** The app's "A" mark: an open chevron in a rounded square, as in the menu bar. */
export function AppMark({ size = 28, className = "", tone = "dark" }: { size?: number; className?: string; tone?: "dark" | "light" }) {
  const bg = tone === "dark" ? "#18181b" : "#ffffff";
  const fg = tone === "dark" ? "#ffffff" : "#0b0b0c";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8.5" fill={bg} />
      <path d="M10.2 22.2 16 9.4l5.8 12.8" fill="none" stroke={fg} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Just the chevron, for the fake menu bar. */
export function Chevron({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M3.4 13.4 8 2.8l4.6 10.6" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
