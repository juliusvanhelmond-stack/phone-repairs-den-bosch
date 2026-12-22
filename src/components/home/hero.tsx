import { Eye, MapPin, Timer } from "lucide-react";
import Image from "next/image";
import heroPhoto from "@/assets/photos/martijn-workplace.jpg";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { Aura } from "@/components/ui/aura";
import { HERO_ICONS } from "@/components/home/hero-icons";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { ContentIcon } from "@/components/repairs/icon";
import heroDevices from "@/assets/photos/hero-devices-small.webp";
import { claims, localizeClaim } from "@/lib/catalog";
import heroJson from "@/content/homepage.json";
import type { Locale } from "@/lib/i18n";

// The texts are edited by the shop in the CMS ("Homepage: tekst bovenaan", client request 2026-12-02).
const KEYS = ["heading", "intro", "point1", "point2", "point3", "point4", "card1Title", "card1Text", "card2Title", "card2Text"] as const;
const ICON_DEFAULTS = ["klok", "oog", "schild", "vinkje"];
/** Claims (claims.json) the hero points already cover; the mobile benefit blocks skip them. */
const HERO_POINT_CLAIMS = ["op-afspraak", "gegevens-veilig", "originele-onderdelen"]; // 30 min stays in the mobile blocks: the photo badge is hidden on phones
/** Icon per point, chosen in the CMS (same in both languages). */
const pointIcons = () => [1, 2, 3, 4].map((n, i) => HERO_ICONS[(heroJson as Record<string, unknown>)[`icon${n}`] as string] ?? HERO_ICONS[ICON_DEFAULTS[i]]);
type HeroText = Record<(typeof KEYS)[number], string>;
function heroText(locale: Locale): HeroText {
  const nl = heroJson as Partial<HeroText> & { en?: Partial<HeroText> };
  return Object.fromEntries(KEYS.map((k) => [k, ((locale === "en" && nl.en?.[k]?.trim()) || nl[k] || "").trim()])) as HeroText;
}

export async function Hero() {
  const { locale, t } = await getI18n();
  const text = heroText(locale);
  const icons = pointIcons();
  return (
    <section className="relative isolate -mt-16 overflow-hidden pt-16 lg:-mt-[4.5rem] lg:flex lg:min-h-[calc(100svh-11.5rem)] lg:flex-col lg:justify-center lg:pt-[4.5rem]">
      <Aura variant="hero" />
      {/* Landscape windows of 768-1023px (iPhone Duo open with the Safari sidebar) keep the photo on the right
          (client, 2026-12-22); portrait tablets stay stacked. */}
      {/* Desktop: the hero fills the first screen so the brand buttons start the dark brands band peeks in 7rem with the Kiyoh and chat badges centred in it, brand buttons just below the fold (client request 2026-12-21). */}
      <div className="container-page grid w-full grid-cols-1 items-center gap-6 pt-4 pb-10 sm:pt-10 lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:pt-6 lg:pb-6 md:max-lg:landscape:grid-cols-[1.25fr_1fr] md:max-lg:landscape:items-start">
        <div className="relative min-w-0 max-w-2xl">
          {/* The page's H1 carries the keyword the current homepage ranks on (SEO audit HV Media). */}
          {/* Phones: title and subline in one column beside the devices image, so no text runs behind the image at any
              width (client mail 2026-12-11). From md both wrappers are `contents`: the layout there is unchanged. */}
          <div className="max-md:relative md:contents">
          <div className="min-w-0 flex-1 md:contents">
          {/* On phones the H1 is the big title of the compact hero (client request 2026-12-06); from md it is the chip. */}
          <div className="hero-h1 glass mb-4 inline-flex sm:mb-6 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-ink-soft max-md:mb-0 max-md:flex max-md:min-h-[calc(clamp(9.775rem,34vw,17rem)*0.6)] max-md:items-center max-md:py-0 max-md:pr-[calc(clamp(9.775rem,34vw,17rem)+0.75rem)] max-md:pl-0">
            {/* White icon in the dark theme, like the photo cards (client request 2026-10-29). */}
            <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent dark:bg-white/10 dark:text-white max-md:hidden">
              <MapPin className="size-4" aria-hidden />
            </span>
            <h1 className="text-[0.9375rem] font-semibold whitespace-nowrap text-ink md:text-base max-md:text-[1.875rem] max-md:leading-[1.08] max-md:font-bold max-md:tracking-tight max-md:whitespace-normal max-md:text-balance">
              {t(`Telefoon reparatie ${site.address.cityShort}`, `Phone repair ${site.address.cityShort}`)}
            </h1>
            <span className="hidden text-sm text-muted md:inline">· {t("op afspraak", "by appointment")}</span>
          </div>
          {/* Smaller on phones so "Bekijk jouw reparatieprijs" shows without scrolling (client request 2026-10-29). */}
          {/* The CMS heading: the big line from md. Phones show their own subline under the H1 (text colour, mail 2026-12-11). */}
          <p className="text-display font-semibold text-balance text-ink max-md:mt-2 max-md:text-[1.0625rem] max-md:leading-snug lg:text-[clamp(2.25rem,0.75rem+2.1vw,3rem)] md:max-lg:landscape:text-[clamp(2rem,4.4vw,2.5rem)]">
            <span className="max-md:hidden">{text.heading}</span>
            {/* Phones only, instead of the heading (client request 2026-12-22). */}
            <span className="md:hidden">
              {t(
                "Je toestel wordt professioneel en zorgvuldig gerepareerd terwijl je meekijkt. Zo weet je precies wat er met je toestel gebeurt en kun je het toestel in de meeste gevallen binnen 30 minuten weer gebruiken.",
                "Your device is repaired professionally and carefully while you watch. That way you know exactly what happens to it, and in most cases you can use it again within 30 minutes.",
              )}
            </span>
          </p>
          </div>
          {/* Phones: a phone, laptop and tablet beside the title (image sent by the client, 2026-12-10; it replaced the
              iPhone photo). */}
          <Image
            src={heroDevices}
            alt=""
            // Pre-sized (544 px, 18 KB) and served as is: the image optimizer starts cold after every deploy and delayed the LCP.
            unoptimized
            priority
            fetchPriority="high"
            className="pointer-events-none absolute top-0 right-0 w-[clamp(9.775rem,34vw,17rem)] drop-shadow-[0_10px_14px_rgb(0_0_0/0.22)] md:hidden"
          />
          </div>
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-pretty text-muted max-md:hidden whitespace-pre-line sm:mt-6 sm:text-xl lg:mt-4 lg:text-lg">
            {text.intro}
          </p>
          {/* Price first, WhatsApp as the second route (mail 2026-10-19). On mobile the pinned bar has WhatsApp. */}
          {/* The search is the central element on every screen (client requests 2026-12-07/08); the price and
              WhatsApp buttons were dropped: the search leads to the price, the WhatsApp button sits in the header. */}
          <CompactDeviceSearch
            hero
            contact={{
              phoneDisplay: site.phone.display,
              phoneHref: site.phone.href,
              email: site.email,
              whatsappNumber: site.whatsapp?.number ?? null,
            }}
          />
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-soft max-md:mt-6 max-md:grid max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-2.5 max-md:text-[0.8125rem] lg:mt-5">
            {([[icons[0], text.point1], [icons[1], text.point2], [icons[2], text.point3], [icons[3], text.point4]] as const)
              .filter(([, label]) => label)
              .map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2 max-md:leading-tight">
                  <Icon className="size-4 shrink-0 text-accent" aria-hidden />
                  {label}
                </li>
              ))}
          </ul>
          {/* Phones: more benefits in small blocks; the "Waarom Phone Repairs" list further down is hidden there
              (client request 2026-12-07). Benefits the points above already name are left out. */}
          <ul className="mt-6 grid grid-cols-3 gap-2 md:hidden">
            {claims
              .filter((c) => !HERO_POINT_CLAIMS.includes(c.id))
              .map((c) => localizeClaim(c, locale))
              .map((c) => (
                <li key={c.id} className="flex flex-col items-center gap-1.5 rounded-2xl smoky-island [--corner-shape:squircle] px-1.5 py-3 text-center">
                  <ContentIcon name={c.icon} className="size-6 text-accent" />
                  <span className="text-[0.75rem] leading-tight font-semibold text-ink">{c.title}</span>
                </li>
              ))}
          </ul>
        </div>

        {/* The photo of Martijn stays on tablet and desktop; phones get the compact hero (client request 2026-12-06). */}
        <div className="relative mt-4 max-md:hidden lg:mt-0 lg:pl-6 md:max-lg:landscape:mt-0">
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-lift)] ring-1 ring-line sm:aspect-[5/4] lg:aspect-[6/5] md:max-lg:landscape:aspect-[4/5]">
            <Image
              src={heroPhoto}
              alt={t(
                "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
                "Martijn of Phone Repairs at his workbench with repair tools",
              )}
              fill
              fetchPriority="high"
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
