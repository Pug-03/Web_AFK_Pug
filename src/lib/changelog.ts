import { readFileSync } from "node:fs";
import path from "node:path";

// Reads content/CHANGELOG.md (a copy of the app's CHANGELOG) at build time.
// Run `pnpm sync` after a release to refresh it.

export type Inline = { text: string; bold?: boolean; code?: boolean; href?: string };
export type ChangeGroup = { title: string; items: Inline[][] };
export type Release = { version: string; date: string; groups: ChangeGroup[] };

let cache: Release[] | null = null;

export function releases(): Release[] {
  if (cache) return cache;
  const source = readFileSync(path.join(process.cwd(), "content/CHANGELOG.md"), "utf8");
  const out: Release[] = [];
  let release: Release | null = null;
  let group: ChangeGroup | null = null;

  for (const raw of source.split("\n")) {
    const line = raw.trimEnd();
    const head = line.match(/^## \[?(\d+\.\d+\.\d+)\]?\s*[-–]\s*(\d{4}-\d{2}-\d{2})/);
    if (head) {
      release = { version: head[1], date: head[2], groups: [] };
      group = null;
      out.push(release);
      continue;
    }
    if (!release) continue;
    const sub = line.match(/^### (.+)/);
    if (sub) {
      group = { title: sub[1].trim(), items: [] };
      release.groups.push(group);
      continue;
    }
    const bullet = line.match(/^[-*] (.+)/);
    if (bullet) {
      if (!group) {
        group = { title: "Changed", items: [] };
        release.groups.push(group);
      }
      group.items.push(inline(bullet[1]));
      continue;
    }
    // A wrapped bullet continues on an indented line.
    if (/^\s{2,}\S/.test(line) && group?.items.length) {
      group.items[group.items.length - 1].push({ text: " " }, ...inline(line.trim()));
    }
  }
  cache = out;
  return out;
}

export function latestRelease(): Release {
  return releases()[0] ?? { version: "0.0.0", date: "", groups: [] };
}

/** **bold**, `code` and [links](url). Everything else stays plain text (React escapes it). */
export function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    if (m[1] !== undefined) parts.push({ text: m[1], bold: true });
    else if (m[2] !== undefined) parts.push({ text: m[2], code: true });
    else parts.push({ text: m[3], href: safeHref(m[4]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

function safeHref(href: string): string | undefined {
  if (/^https:\/\//.test(href)) return href;
  if (/^[\w./-]+\.md(#[\w-]+)?$/.test(href)) return `https://github.com/Pug-03/AFK_Pug/blob/main/${href}`;
  return undefined;
}
