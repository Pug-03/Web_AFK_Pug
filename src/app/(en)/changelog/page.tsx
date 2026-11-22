import { ChangelogPage } from "@/views/pages";
import { dicts } from "@/lib/i18n";
import { meta } from "@/lib/meta";

const t = dicts.en;
export const metadata = meta(t, "/changelog/", t.pages.changelog.title, t.pages.changelog.lead);

export default function Page() {
  return <ChangelogPage t={t} />;
}
