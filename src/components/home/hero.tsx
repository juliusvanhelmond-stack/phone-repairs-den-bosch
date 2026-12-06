import { Link } from "@/components/i18n/link";
import { ArrowRight, Eye, MapPin, MessageCircle, Timer } from "lucide-react";
import Image from "next/image";
import heroPhoto from "@/assets/photos/martijn-workplace.jpg";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n-server";
import { site, whatsappHref, whatsappMessage } from "@/lib/site";
import { Aura } from "@/components/ui/aura";
import { HERO_ICONS } from "@/components/home/hero-icons";
import heroJson from "@/content/homepage.json";
import type { Locale } from "@/lib/i18n";

// The texts are edited by the shop in the CMS ("Homepage: tekst bovenaan", client request 2026-12-02).
const KEYS = ["heading", "intro", "point1", "point2", "point3", "point4", "card1Title", "card1Text", "card2Title", "card2Text"] as const;
const ICON_DEFAULTS = ["klok", "oog", "schild", "vinkje"];
/** Icon per point, chosen in the CMS (same in both languages). */
const pointIcons = () => [1, 2, 3, 4].map((n, i) => HERO_ICONS[(heroJson as Record<string, unknown>)[`icon${n}`] as string] ?? HERO_ICONS[ICON_DEFAULTS[i]]);
type HeroText = Record<(typeof KEYS)[number], string>;
function heroText(locale: Locale): HeroText {
  const nl = heroJson as Partial<HeroText> & { en?: Partial<HeroText> };
  return Object.fromEntries(KEYS.map((k) => [k, ((locale === "en" && nl.en?.[k]?.trim()) || nl[k] || "").trim()])) as HeroText;
}

export async function Hero() {
  const { locale, t } = await getI18n();
  const wa = whatsappHref(whatsappMessage({ locale }));
  const text = heroText(locale);
  const icons = pointIcons();
  return (
    <section className="relative isolate -mt-16 overflow-hidden pt-16 lg:-mt-[4.5rem] lg:pt-[4.5rem]">
      <Aura variant="hero" />
      <div className="container-page grid items-center gap-6 pt-4 pb-10 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-6 lg:pb-6">
        <div className="max-w-2xl animate-fade-up">
          {/* The page's H1 carries the keyword the current homepage ranks on (SEO audit HV Media). */}
          <div className="glass mb-4 inline-flex sm:mb-6 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-ink-soft">
            {/* White icon in the dark theme, like the photo cards (client request 2026-10-29). */}
            <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent dark:bg-white/10 dark:text-white">
              <MapPin className="size-4" aria-hidden />
            </span>
            <h1 className="text-[0.9375rem] font-semibold whitespace-nowrap text-ink sm:text-base">
              {t(`Telefoon reparatie ${site.address.cityShort}`, `Phone repair ${site.address.cityShort}`)}
            </h1>
            <span className="hidden text-sm text-muted sm:inline">· {t("op afspraak", "by appointment")}</span>
          </div>
          {/* Smaller on phones so "Bekijk jouw reparatieprijs" shows without scrolling (client request 2026-10-29). */}
          <p className="text-display font-semibold text-balance text-ink max-sm:text-[1.75rem] max-sm:leading-[1.12] lg:text-[clamp(2.25rem,0.75rem+2.1vw,3rem)]">
            {text.heading}
          </p>
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-pretty text-muted sm:mt-6 sm:text-xl lg:mt-4 lg:text-lg">
            {text.intro}
          </p>
          {/* Price first, WhatsApp as the second route (mail 2026-10-19). On mobile the pinned bar has WhatsApp. */}
          <div className="mt-4 flex flex-wrap gap-3 sm:mt-9 lg:mt-6">
            <Button asChild size="lg">
              <Link href="#toestel-zoeken">
                {t("Bekijk jouw reparatieprijs", "See your repair price")}
                <ArrowRight className="rotate-90" aria-hidden />
              </Link>
            </Button>
            {wa && (
              <Button asChild size="lg" variant="secondary" className="max-md:hidden">
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden />
                  {/* Only here, next to the personal introduction (client request 2026-10-21). */}
                  {t("WhatsApp Martijn", "WhatsApp Martijn")}
                </a>
              </Button>
            )}
          </div>
          <ul className="mt-10 lg:mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-soft">
            {([[icons[0], text.point1], [icons[1], text.point2], [icons[2], text.point3], [icons[3], text.point4]] as const)
              .filter(([, label]) => label)
              .map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="size-4 text-accent" aria-hidden />
                  {label}
                </li>
              ))}
          </ul>
        </div>

        <div className="relative mt-4 lg:mt-0 lg:pl-6">
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-lift)] ring-1 ring-line sm:aspect-[5/4] lg:aspect-[6/5]">
            <Image
              src={heroPhoto}
              alt={t(
                "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
                "Martijn of Phone Repairs at his workbench with repair tools",
              )}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[42%_40%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(34_34_34/0.35),transparent_45%)]" aria-hidden />
          </div>
          {text.card1Title && (
          <FloatingCard className="bottom-4 left-4 sm:top-8 sm:right-8 sm:bottom-auto sm:left-auto lg:-right-4" delay="0.5s">
            {/* In the dark theme like the "Kijk gerust mee" icon: white on dark (client request 2026-10-29). */}
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent dark:bg-night dark:text-white">
              <Timer className="size-[1.125rem]" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{text.card1Title}</span>
              <span className="block text-xs text-muted">{text.card1Text}</span>
            </span>
          </FloatingCard>
          )}
          {text.card2Title && (
          <FloatingCard className="bottom-5 left-4 max-sm:hidden sm:bottom-8 sm:left-8 lg:left-0" delay="0.7s">
            {/* Same as the clock icon (client request 2026-10-29). */}
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent dark:bg-night dark:text-white">
              <Eye className="size-[1.125rem]" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{text.card2Title}</span>
              <span className="block text-xs text-muted">{text.card2Text}</span>
            </span>
          </FloatingCard>
          )}
        </div>
      </div>
    </section>
  );
}

function FloatingCard({
  className,
  delay,
  children,
}: {
  className: string;
  delay: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`glass absolute flex animate-fade-up items-center gap-3 rounded-2xl py-2.5 pr-4 pl-2.5 ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden
    >
      {children}
    </div>
  );
}
