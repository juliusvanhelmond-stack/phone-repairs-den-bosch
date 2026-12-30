import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { cn, tidy } from "@/lib/utils";

/** An eyebrow that says the same as the title ("Voor Oss" above "Telefoon reparatie voor Oss") is not shown. */
const repeats = (eyebrow: string, title: ReactNode) => typeof title === "string" && title.toLowerCase().includes(eyebrow.trim().toLowerCase());

export function PageIntro({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
  aside,
  bottom,
  beside,
  even,
  className,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  /** Full-width element anchored to the bottom of the intro (e.g. the skyline). */
  bottom?: ReactNode;
  /** Keep `aside` next to the text on tablets and the opened iPhone Duo too, instead of below it; "not-on-phones" leaves it out there. */
  beside?: boolean | "not-on-phones";
  /** Two equal columns on desktop, for an `aside` with text in it that has to stay readable. */
  even?: boolean;
  className?: string;
}) {
  return (
    <section className={cn("tone-dark overflow-hidden", className)}>
      <div
        className={cn(
          "container-page grid gap-10 pt-8 pb-14 lg:pb-20",
          aside && "items-center lg:grid-cols-[1.15fr_0.85fr]",
          even && "lg:grid-cols-2",
          beside && "tablet:max-lg:grid-cols-[1.1fr_0.9fr] tablet:max-lg:gap-6",
        )}
      >
        <div>
          <Breadcrumbs items={crumbs} className="mb-10 lg:mb-14" />
          {eyebrow && !repeats(eyebrow, title) && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="text-headline font-semibold text-balance text-ink">{tidy(title)}</h1>
          {intro && <div className="mt-5 max-w-read text-base leading-relaxed text-pretty text-muted">{tidy(intro)}</div>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className={cn(beside === "not-on-phones" && "hidden tablet:block")}>{aside}</div>}
      </div>
      {bottom && <div className="container-page -mb-px">{bottom}</div>}
    </section>
  );
}
