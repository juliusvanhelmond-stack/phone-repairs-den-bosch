import { Link } from "@/components/i18n/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ContentIcon } from "@/components/repairs/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { localizeRepair, repairPath, repairs } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { Aura } from "@/components/ui/aura";

export async function PopularRepairs() {
  const { locale, t } = await getI18n();
  const items = repairs
    .filter((r) => r.popular)
    .slice(0, 6)
    .map((r) => localizeRepair(r, locale));
  return (
    <section className="tone-dark relative isolate overflow-hidden py-10 lg:py-14">
      <Aura variant="dark" />
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              eyebrow={t("Populaire reparaties", "Popular repairs")}
              title={t("Waar kunnen we je mee helpen?", "What can we help you with?")}
              intro={t(
                "De meest voorkomende reparaties voor telefoons, tablets en MacBooks.",
                "The most common repairs for smartphones, tablets and MacBooks.",
              )}
            />
          </Reveal>
        </div>
        {/* Two smaller blocks side by side on phones, less scrolling (client request 2026-12-07). */}
        <ul className="mt-12 grid grid-cols-2 gap-2 max-sm:mt-8 sm:gap-4 lg:grid-cols-3">
          {items.map((r, i) => (
            <li key={r.id}>
              <Reveal delay={i * 0.05} className="h-full">
                <Link
                  href={repairPath(r.slug)}
                  className="group relative flex h-full flex-col rounded-[var(--radius-card)] bg-surface p-7 ring-1 max-sm:p-3.5 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] hover:ring-line-strong"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-mist text-ink ring-1 ring-line transition-colors duration-300 max-sm:size-9 max-sm:rounded-xl group-hover:bg-accent group-hover:text-white group-hover:ring-accent">
                    <ContentIcon name={r.icon} className="size-[1.375rem] max-sm:size-[1.125rem]" />
                  </span>
                  <h3 className="mt-10 text-xl font-semibold tracking-tight text-ink max-sm:mt-3 max-sm:text-[0.9375rem] max-sm:leading-snug">{r.name}</h3>
                  <p className="mt-2 leading-relaxed text-pretty text-muted max-sm:mt-1 max-sm:line-clamp-3 max-sm:text-[0.8125rem] max-sm:leading-snug">{r.summary}</p>
                  <ArrowUpRight
                    className="absolute top-7 right-7 size-5 text-line-strong max-sm:top-3.5 max-sm:right-3.5 max-sm:size-4 transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                    aria-hidden
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
