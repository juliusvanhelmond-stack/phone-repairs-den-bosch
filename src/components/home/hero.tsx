import { Eye, MapPin, Timer } from "lucide-react";
import Image from "next/image";
import heroPhoto from "@/assets/photos/martijn-workplace.webp";
import heroDesktop from "@/assets/photos/hero-workplace.webp";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { HERO_ICONS } from "@/components/home/hero-icons";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { ContentIcon } from "@/components/repairs/icon";
import heroRepair from "@/assets/photos/hero-repair-small.webp";
import { claims, localizeClaim } from "@/lib/catalog";
import heroJson from "@/content/homepage.json";
import type { Locale } from "@/lib/i18n";

// The texts are edited by the shop in the CMS ("Homepage: tekst bovenaan", client request 2026-12-02).
const KEYS = ["heading", "intro", "point1", "point2", "point3", "point4", "card1Title", "card1Text", "card2Title", "card2Text"] as const;
const ICON_DEFAULTS = ["klok", "oog", "schild", "vinkje"];
/** Claims (claims.json) the hero points already cover; the mobile benefit blocks skip them. */
const HERO_POINT_CLAIMS = ["op-afspraak", "gegevens-veilig", "originele-onderdelen"];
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
    <section className="relative isolate -mt-16 overflow-clip pt-16 lg:-mt-[4.5rem] lg:min-h-[calc(100svh-11.5rem)] lg:pt-[4.5rem]">
      {/* Desktop: text beside the framed photo. The hero fills the first screen so the dark brands band peeks in 7rem with the Kiyoh and chat badges centred in it, brand buttons just below the fold (client request 2026-12-21, back on 2026-12-30). */}
      {/* Centred by a fixed offset (33.5rem is the height of the content), not by justify-center: the photo would jump when search results open. */}
      <div className="container-page hero-grid pt-4 pb-10 sm:pt-10 lg:mt-[max(0px,calc((100svh-49.5rem)/2))] lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-start lg:gap-10 lg:pt-6 lg:pb-6">
        <div className="relative min-w-0 max-lg:mx-auto max-w-6xl md:max-lg:flex md:max-lg:flex-col md:max-lg:items-center lg:max-w-2xl">
          {/* The page's H1 carries the keyword the current homepage ranks on (SEO audit HV Media). */}
          {/* Phones: title and subline in one column beside the devices image, so no text runs behind the image at any
              width (client mail 2026-12-11). From md both wrappers are `contents`: the layout there is unchanged. */}
          <div className="max-md:relative md:contents">
          <div className="min-w-0 flex-1 md:contents">
          {/* On phones the H1 is the big title of the compact hero (client request 2026-12-06); from md it is the chip. */}
          <div className="hero-h1 glass mb-4 inline-flex sm:mb-6 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-ink-soft max-md:mb-0 max-md:flex max-md:min-h-[calc(clamp(9.775rem,34vw,17rem)*0.67)] max-md:items-center max-md:py-0 max-md:pr-[calc(clamp(9.775rem,34vw,17rem)+0.75rem)] max-md:pl-0">
            {/* White icon in the dark theme, like the photo cards (client request 2026-10-29). */}
            <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent-strong dark:bg-white/10 dark:text-white max-md:hidden">
              <MapPin className="size-4" aria-hidden />
            </span>
            <h1 className="text-base font-semibold whitespace-nowrap text-ink max-md:text-headline max-md:font-bold max-md:tracking-tight max-md:whitespace-normal max-md:text-balance">
              {t(`Telefoon Reparatie ${site.address.cityShort}`, `Phone Repair ${site.address.cityShort}`)}
            </h1>
            <span className="hidden text-sm text-muted md:inline">· {t("altijd op afspraak", "always by appointment")}</span>
          </div>
          {/* Smaller on phones so "Bekijk jouw reparatieprijs" shows without scrolling (client request 2026-10-29). */}
          {/* The CMS heading: the big line from md. Phones show their own subline under the H1 (text colour, mail 2026-12-11). */}
          <p className="text-display font-semibold text-balance text-ink max-md:mt-2 max-md:font-normal max-md:text-pretty max-md:text-base max-md:leading-normal max-md:tracking-normal md:max-lg:text-center lg:text-[clamp(2.25rem,0.75rem+2.1vw,3rem)]">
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
          {/* Phones: the shop's own photo of Martijn at work beside the title, St. Pauli logo in view (client request
              2026-12-23; it replaced the image of cracked devices). */}
          <Image
            src={heroRepair}
            alt=""
            // Pre-sized (720 px) and served as is: the image optimizer starts cold after every deploy and delayed the LCP.
            unoptimized
            priority
            fetchPriority="high"
            className="pointer-events-none absolute top-0 right-0 w-[min(clamp(9.775rem,34vw,17rem),44vw)] rounded-2xl shadow-[0_10px_14px_rgb(0_0_0/0.22)] md:hidden"
          />
          </div>
          <p className="mt-6 max-w-read text-base leading-relaxed text-pretty whitespace-pre-line text-ink-soft max-md:hidden md:max-lg:text-center lg:mt-4 lg:max-w-xl">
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
          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-3 md:max-lg:justify-center lg:gap-x-6 text-sm text-ink-soft max-md:mt-6 max-md:grid max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-2.5 lg:mt-5">
            {([[icons[0], text.point1], [icons[1], text.point2], [icons[2], text.point3], [icons[3], text.point4]] as const)
              .filter(([, label]) => label)
              .map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2 max-md:leading-tight">
                  <Icon className="size-4 shrink-0 text-accent-strong" aria-hidden />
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
                <li key={c.id} className="flex flex-col items-center gap-1.5 rounded-2xl smoky-island px-1.5 py-3 text-center">
                  <ContentIcon name={c.icon} className="size-6 text-accent-strong" />
                  <span className="text-sm leading-tight font-semibold text-ink">{c.title}</span>
                </li>
              ))}
          </ul>
        </div>

        {/* Desktop only: the framed photo with two cards. Phones and upright tablets get the photo below. */}
        {/* No blurred placeholder: Martijn saw it as a photo that loads blurry and too light (2026-12-31). The photo is
            pre-sized and asked for in the head, only where it shows, so it is there with the rest of the page. */}
        <link rel="preload" as="image" href={heroDesktop.src} media="(min-width: 64rem)" fetchPriority="high" />
        <div className="relative pl-6 max-lg:hidden">
          <div className="relative aspect-[6/5] overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-lift)] ring-1 ring-line">
            {/* Not lazy, or Safari fetches the preloaded photo again. Phones and tablets, where this is hidden, get the small
                photo they load anyway instead of an extra download. */}
            <picture>
              <source media="(min-width: 64rem)" srcSet={heroDesktop.src} />
              <Image
                src={heroRepair}
                unoptimized
                alt={t(
                  "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
                  "Martijn of Phone Repairs at his workbench with repair tools",
                )}
                fill
                loading="eager"
                fetchPriority="high"
                className="object-cover object-[42%_40%]"
              />
            </picture>
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(34_34_34/0.35),transparent_45%)]" aria-hidden />
          </div>
          {text.card1Title && (
          <FloatingCard className="top-8 -right-4" delay="0.5s">
            {/* In the dark theme like the "Kijk gerust mee" icon: white on dark (client request 2026-10-29). */}
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent-strong dark:bg-night dark:text-white">
              <Timer className="size-[1.125rem]" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{text.card1Title}</span>
              <span className="block text-xs text-ink-soft">{text.card1Text}</span>
            </span>
          </FloatingCard>
          )}
          {text.card2Title && (
          <FloatingCard className="bottom-8 left-0" delay="0.7s">
            {/* Same as the clock icon (client request 2026-10-29). */}
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent-strong dark:bg-night dark:text-white">
              <Eye className="size-[1.125rem]" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{text.card2Title}</span>
              <span className="block text-xs text-ink-soft">{text.card2Text}</span>
            </span>
          </FloatingCard>
          )}
        </div>
      </div>
      {/* Phones and upright tablets: the shop's own photo on the page margins, with squircle corners like every other
          photo (Martijn, 2026-12-31) and standing still (Martijn, 2026-12-30: no animation). */}
      <div className="container-page pb-10 lg:hidden">
        <div className="relative aspect-[4/3] max-h-[92svh] w-full overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-lift)] ring-1 ring-line">
          <Image
            src={heroPhoto}
            alt={t(
              "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
              "Martijn of Phone Repairs at his workbench with repair tools",
            )}
            fill
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[32%_0%]"
          />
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
