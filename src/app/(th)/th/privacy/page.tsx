import { PrivacyPage } from "@/views/pages";
import { dicts } from "@/lib/i18n";
import { meta } from "@/lib/meta";

const t = dicts.th;
export const metadata = meta(t, "/privacy/", t.pages.privacy.title, t.pages.privacy.lead);

export default function Page() {
  return <PrivacyPage t={t} />;
}
