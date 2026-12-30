import { Droplets, FlaskConical, Hourglass, ShieldOff, Umbrella } from "lucide-react";

const ICONS = [FlaskConical, Droplets, Umbrella, Hourglass];
const split = (s: string) => {
  const [title, ...rest] = s.split(": ");
  return [title, rest.join(": ")];
};

// shortcut: reads the ten CMS bullets by position; another count falls back to the plain list, a reorder needs an edit here.
export function WaterResistance({ bullets, locale }: { bullets: string[]; locale: "nl" | "en" }) {
  const t = (nl: string, en: string) => (locale === "nl" ? nl : en);
  const [lab, dirty, liquids, accident, wear, warranty, ldi, appleIntro, spec, aging] = bullets;
  const points = [`${lab} ${dirty}`, liquids, accident, wear].map(split);
  return (
    <div className="@container mt-6 space-y-4">
      <ul className="grid gap-x-10 @xl:grid-cols-2 @5xl:grid-cols-4">
        {points.map(([title, text], i) => {
          const Icon = ICONS[i];
          return (
            <li key={title} className="border-t border-line py-5">
              <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent-strong">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-3 font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-base leading-relaxed text-ink-soft">{text}</p>
            </li>
          );
        })}
      </ul>
      <div className="grid items-start gap-4 @4xl:grid-cols-2">
      <div className="rounded-2xl bg-warning-soft p-5 text-warning ring-1 ring-amber-200">
        {[warranty, ldi].map(split).map(([title, text]) => (
          <p key={title} className="text-base leading-relaxed [&+p]:mt-3">
            <strong className="block font-semibold">{title}</strong>
            {text.charAt(0).toUpperCase() + text.slice(1)}
          </p>
        ))}
      </div>
      <figure className="overflow-hidden rounded-2xl ring-1 ring-line">
        <div className="flex items-center gap-4 bg-night p-5 text-white">
          <ShieldOff className="size-8 shrink-0 text-accent-light" aria-hidden />
          <p className="text-base font-semibold">{t("Apple geeft nooit garantie bij waterschade", "Apple never covers water damage under warranty")}</p>
        </div>
        <div className="bg-mist p-5">
          <figcaption className="font-semibold text-ink">{appleIntro.replace("Apple zegt bijvoorbeeld over de", "Apple over de").replace(" dit:", "").replace("Apple, for example, says the following about", "Apple on").replace(/:$/, "")}</figcaption>
          <blockquote className="mt-2 border-l-4 border-accent pl-4 text-base leading-relaxed text-ink-soft">
            <p>{spec}</p>
            <p className="mt-2">{aging}</p>
          </blockquote>
          <a href="https://support.apple.com/en-us/125090" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-accent-strong underline">
            {t("Bron: Apple, technische specificaties (Engels)", "Source: Apple, tech specs")}
          </a>
        </div>
      </figure>
      </div>
    </div>
  );
}
