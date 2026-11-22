import { HomePage } from "@/views/pages";
import { dicts } from "@/lib/i18n";
import { meta } from "@/lib/meta";

export const metadata = meta(dicts.th, "/");

export default function Page() {
  return <HomePage t={dicts.th} />;
}
