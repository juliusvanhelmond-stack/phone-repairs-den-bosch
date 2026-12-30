import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { cn } from "@/lib/utils";
import { Aura } from "@/components/ui/aura";

export function PageIntro({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
  aside,
  bottom,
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
  className?: string;
}) {
  return (
    <section className={cn("tone-dark relative isolate overflow-hidden", className)}>
      <Aura variant="dark" />
      <div
        className={cn(
          "container-page grid gap-10 pt-8 pb-14 lg:pb-20",
          aside && "items-center lg:grid-cols-[1.15fr_0.85fr]",
        )}
      >
        <div className="animate-fade-up">
          <Breadcrumbs items={crumbs} className="mb-10 lg:mb-14" />
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="text-headline font-semibold text-balance text-ink">{title}</h1>
          {intro && <div className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-muted">{intro}</div>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className="animate-fade-up [animation-delay:120ms]">{aside}</div>}
      </div>
      {bottom && <div className="container-page -mb-px">{bottom}</div>}
    </section>
  );
}
