import { Cpu, Database, HelpCircle, History, Hourglass, Microscope, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import microscope from "@/assets/photos/martijn-microscope.jpg";

function Tiles({ items }: { items: { Icon: LucideIcon; title: string; text: string }[] }) {
  return (
    <ul className="grid gap-x-8 @xl:grid-cols-3">
      {items.map(({ Icon, title, text }) => (
        <li key={title} className="border-t border-line py-5">
          <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent-strong">
            <Icon className="size-5" aria-hidden />
          </span>
          <h3 className="mt-3 font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-base leading-relaxed text-ink-soft">{text}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Visual blocks for the motherboard page, in the style of the water damage page (client, 2026-12-28).
 * The text stays in the CMS. Returns null for any other section.
 */
// shortcut: reads the CMS paragraphs by position; another count falls back to plain text, a reorder needs an edit here.
export function motherboardBlock(heading: string, body: string[], locale: "nl" | "en") {
  const t = (nl: string, en: string) => (locale === "nl" ? nl : en);

  if (/microsoldeerapparatuur|micro-soldering equipment/i.test(heading) && body.length === 3) {
    return (
      <div key="equipment" className="@container mt-6 space-y-4">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl ring-1 ring-line @3xl:aspect-[21/9]">
          <Image
            src={microscope}
            alt={t("Martijn repareert een moederbord onder de microscoop", "Martijn repairing a motherboard under the microscope")}
            fill
            sizes="(min-width: 768px) 75rem, 100vw"
            placeholder="blur"
            className="object-cover"
          />
        </div>
        <Tiles
          items={[
            { Icon: Microscope, title: t("Trinoculaire microscoop", "Trinocular microscope"), text: body[0] },
            { Icon: Cpu, title: t("BGA-chips", "BGA chips"), text: body[1] },
            { Icon: Wrench, title: t("Professioneel gereedschap", "Professional tools"), text: body[2] },
          ]}
        />
      </div>
    );
  }

  if (/^(risico|risks)/i.test(heading) && body.length === 5) {
    return (
      <div key="risks" className="@container mt-6 space-y-4">
        <Tiles
          items={[
            { Icon: HelpCircle, title: t("Herstel is niet zeker", "Recovery is not certain"), text: body[0] },
            { Icon: Hourglass, title: t("Zwakke onderdelen", "Weakened components"), text: body[1] },
            { Icon: History, title: t("Storingen achteraf", "Faults afterwards"), text: body[2] },
          ]}
        />
        <div className="overflow-hidden rounded-2xl ring-1 ring-line">
          <div className="flex items-center gap-4 bg-night p-5 text-white">
            <Database className="size-8 shrink-0 text-accent-light" aria-hidden />
            <p className="text-base font-semibold">{t("Behoud van data is nooit gegarandeerd", "Data retention is never guaranteed")}</p>
          </div>
          <div className="grid gap-x-12 gap-y-3 bg-mist p-5 text-base leading-relaxed text-ink-soft @3xl:grid-cols-2">
            <p>{body[3]}</p>
            <p>{body[4]}</p>
          </div>
        </div>
      </div>
    );
  }

  if (/ondeskundige|unprofessional/i.test(heading) && body.length === 3) {
    return (
      <div key="prior" className="mt-4 grid items-start gap-x-12 gap-y-4 lg:grid-cols-2">
        <div className="space-y-4 leading-relaxed text-ink-soft">
          <p>{body[0]}</p>
          <p>{body[1]}</p>
        </div>
        <p className="rounded-2xl bg-warning-soft p-5 text-base leading-relaxed text-warning ring-1 ring-amber-200">{body[2]}</p>
      </div>
    );
  }

  return null;
}
