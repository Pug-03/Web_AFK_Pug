import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import { dicts } from "@/lib/i18n";

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell t={dicts.en}>{children}</Shell>;
}
