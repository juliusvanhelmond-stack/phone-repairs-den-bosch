import { MapPin } from "lucide-react";
import Image from "next/image";
import heroPhoto from "@/assets/photos/martijn-workplace.jpg";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { Aura } from "@/components/ui/aura";
import { HERO_ICONS } from "@/components/home/hero-icons";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { ContentIcon } from "@/components/repairs/icon";
import heroRepair from "@/assets/photos/hero-repair-small.webp";
import { claims, localizeClaim } from "@/lib/catalog";
import heroJson from "@/content/homepage.json";
import type { Locale } from "@/lib/i18n";

// The texts are edited by the shop in the CMS ("Homepage: tekst bovenaan", client request 2026-12-02).
const KEYS = ["heading", "intro", "point1", "point2", "point3", "point4"] as const;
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
    <section className="relative isolate -mt-16 overflow-clip pt-16 lg:-mt-[4.5rem] lg:pt-[4.5rem]">
      <Aura variant="hero" />
      {/* Desktop: the text fills the first screen and the top 7rem of the photo peeks in, with the Kiyoh and chat badges over it.
          Centred by a fixed offset (28.5rem is about the height of the text), so nothing jumps while searching; tall screens (iPad Pro upright) show more of the photo. */}
      <div className="container-page hero-grid pt-4 pb-10 sm:pt-10 lg:min-h-[min(100svh-16rem,52rem)] lg:pt-[clamp(1.5rem,(100svh-47.5rem)/2,10rem)] lg:pb-6">
        <div className="relative mx-auto min-w-0 max-w-6xl md:flex md:flex-col md:items-center">
          {/* The page's H1 carries the keyword the current homepage ranks on (SEO audit HV Media). */}
          {/* Phones: title and subline in one column beside the devices image, so no text runs behind the image at any
              width (client mail 2026-12-11). From md both wrappers are `contents`: the layout there is unchanged. */}
          <div className="max-md:relative md:contents">
          <div className="min-w-0 flex-1 md:contents">
          {/* On phones the H1 is the big title of the compact hero (client request 2026-12-06); from md it is the chip. */}
          <div className="hero-h1 glass mb-4 inline-flex sm:mb-6 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-ink-soft max-md:mb-0 max-md:flex max-md:min-h-[calc(clamp(9.775rem,34vw,17rem)*0.67)] max-md:items-center max-md:py-0 max-md:pr-[calc(clamp(9.775rem,34vw,17rem)+0.75rem)] max-md:pl-0">
            {/* White icon in the dark theme, like the photo cards (client request 2026-10-29). */}
            <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent dark:bg-white/10 dark:text-white max-md:hidden">
              <MapPin className="size-4" aria-hidden />
            </span>
            <h1 className="text-[0.9375rem] font-semibold whitespace-nowrap text-ink md:text-base max-md:text-[1.875rem] max-md:leading-[1.08] max-md:font-bold max-md:tracking-tight max-md:whitespace-normal max-md:text-balance">
              {t(`Telefoon Reparatie ${site.address.cityShort}`, `Phone Repair ${site.address.cityShort}`)}
            </h1>
            <span className="hidden text-sm text-muted md:inline">· {t("op afspraak", "by appointment")}</span>
          </div>
          {/* Smaller on phones so "Bekijk jouw reparatieprijs" shows without scrolling (client request 2026-10-29). */}
          {/* The CMS heading: the big line from md. Phones show their own subline under the H1 (text colour, mail 2026-12-11). */}
          <p className="text-display font-semibold text-balance text-ink max-md:mt-2 max-md:font-normal max-md:text-pretty max-md:text-[1rem] max-md:leading-snug md:text-center lg:text-[clamp(2.25rem,min(0.75rem+3.6vw,8svh),4.4rem)]">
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
          <p className="mt-6 max-w-3xl text-center text-xl leading-relaxed text-pretty whitespace-pre-line text-muted max-md:hidden lg:mt-5 lg:text-lg">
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
          <ul className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm text-ink-soft max-md:mt-6 max-md:grid max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-2.5 max-md:text-[0.8125rem] lg:mt-5">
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
                <li key={c.id} className="flex flex-col items-center gap-1.5 rounded-2xl smoky-island px-1.5 py-3 text-center">
                  <ContentIcon name={c.icon} className="size-6 text-accent" />
                  <span className="text-[0.75rem] leading-tight font-semibold text-ink">{c.title}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
      {/* The shop's own photo grows to the full width while scrolling (Martijn, 2026-12-30, proposal 1; it replaced the
          framed photo with two cards beside the text). See .hero-photo in globals.css. */}
      <div className="hero-photo">
        <div className="relative h-[min(75vw,92svh)] overflow-clip bg-mist">
          <Image
            src={heroPhoto}
            alt={t(
              "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
              "Martijn of Phone Repairs at his workbench with repair tools",
            )}
            fill
            fetchPriority="high"
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[32%_0%]"
          />
        </div>
      </div>
    </section>
  );
}
