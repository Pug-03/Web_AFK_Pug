import { SupportPage } from "@/views/pages";
import { dicts } from "@/lib/i18n";
import { meta } from "@/lib/meta";

const t = dicts.th;
export const metadata = meta(t, "/support/", t.pages.support.title, t.pages.support.lead);

export default function Page() {
  return <SupportPage t={t} />;
}
