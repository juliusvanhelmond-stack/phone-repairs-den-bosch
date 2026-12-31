import { Link } from "@/components/i18n/link";
import { getI18n } from "@/lib/i18n-server";
import announcement from "@/data/generated/announcement.json";

type Announcement = { text: string; textEn?: string; linkLabel?: string; linkHref?: string } | null;

/**
 * Announcement above the top bar (holidays, changed hours…), switched on and written by the shop
 * in the CMS ("Mededeling bovenaan"; client request, 2026-10-16). Nothing is rendered when it is off.
 */
export async function AnnouncementBar() {
  const a = announcement as Announcement;
  if (!a) return null;
  const { t } = await getI18n();
  const text = t(a.text, a.textEn ?? a.text);
  const [first, ...more] = text.split(/(?<=[.!?])\s+/);
  const rest = more.join(" ");
  const external = a.linkHref && /^https?:\/\//.test(a.linkHref);
  return (
    <div role="status" className="bg-accent text-white">
      <p className="container-page flex flex-wrap items-center justify-center gap-x-2 py-1.5 text-center text-[clamp(10px,calc((100vw-32px)/31),15px)] leading-snug font-medium">
        {/* Sentence one on the first line, the rest on the second (client request 2026-12-19) */}
        <span>{first}</span>
        {rest && <span className="basis-full lg:basis-auto">{rest}</span>}
        {a.linkHref &&
          a.linkLabel &&
          (external ? (
            <a href={a.linkHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:no-underline">
              {a.linkLabel}
            </a>
          ) : (
            <Link href={a.linkHref} className="underline underline-offset-4 hover:no-underline">
              {a.linkLabel}
            </Link>
          ))}
      </p>
    </div>
  );
}
