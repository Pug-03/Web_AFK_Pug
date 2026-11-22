import { DownloadPage } from "@/views/pages";
import { dicts } from "@/lib/i18n";
import { meta } from "@/lib/meta";

const t = dicts.en;
export const metadata = meta(t, "/download/", t.pages.download.title, t.pages.download.lead);

export default function Page() {
  return <DownloadPage t={t} />;
}
