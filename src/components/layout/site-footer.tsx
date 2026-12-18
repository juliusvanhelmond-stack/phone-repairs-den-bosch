import { Snow } from "@/components/layout/top-bar-snow";
import { Link } from "@/components/i18n/link";
import { Mail, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { PaymentLogos } from "@/components/ui/payment-methods";
import { SOCIAL_MARKS } from "@/components/layout/social-marks";
import { Logo } from "@/components/layout/logo";
import { blogPath, brandEntries, devices, getBlogPost, landingPages, localizeLanding, localizeRepair, repairPath, repairs } from "@/lib/catalog";
import { ACCESSORIES_PATH, hasAccessories } from "@/lib/accessories";
import { getI18n } from "@/lib/i18n-server";
import { fullAddress, mapsUrl, site, whatsappHref, whatsappMessage } from "@/lib/site";

const moreIds = [
  "waterschade-reparatie-phone-repairs",
  "moederbord-reparatie-den-bosch",
  "data-recovery",
  "nintendo-switch-reparatie",
  "pre-owned-toestellen",
  "bijzondere-merken-reparatie",
  "zakelijke-reparatie",
  "telefoon-en-tablet-hulp",
  "reparatie-opsturen",
];
/** Info pages kept from the current site, listed with the company links. */
const infoIds = [
  "garantie",
  "originele-onderdelen-phone-repairs",
  "iphone-premium-oled-scherm",
  "iphone-onderdelen-kalibreren",
  "verzekering",
  "duurzaamheid-en-telefoonreparatie",
  "klantenservice-phone-repairs",
];

export async function SiteFooter() {
  const { locale, t } = await getI18n();
  const wa = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  const companyLinks = [
    { label: t("Werkwijze", "How it works"), href: "/werkwijze" },
    { label: t("Over ons", "About us"), href: "/over-ons" },
    { label: t("Veelgestelde vragen", "FAQ"), href: "/veelgestelde-vragen" },
    { label: "Contact", href: "/contact" },
    { label: t("Afspraak maken", "Make an appointment"), href: "/afspraak" },
    { label: t("Werkgebied", "Service area"), href: "/werkgebied" },
    { label: "Blog", href: "/blog-post" },
  ];
  const pageLinks = (ids: string[]) =>
    ids.flatMap((id) => {
      const page = landingPages.find((p) => p.id === id);
      return page ? [{ label: localizeLanding(page, locale).title, href: page.path }] : [];
    });
  // "Telefoon kopen?" for the pre-owned page, as in the header menu (client request 2026-12-02).
  const moreLinks = pageLinks(moreIds).map((l) =>
    l.href === "/pre-owned-toestellen" ? { ...l, label: t("Telefoon kopen?", "Buy a phone?") } : l,
  );
  // The hydrogel screen protector page (a blog post on the current site), asked for in the menu (2026-10-14).
  if (getBlogPost("flexible-hydrogel-screen-protectors")) {
    moreLinks.push({ label: t("Hydrogel screenprotector", "Hydrogel screen protector"), href: blogPath("flexible-hydrogel-screen-protectors") });
  }
  if (hasAccessories) moreLinks.push({ label: t("Top telefoon accessoires", "Top phone accessories"), href: ACCESSORIES_PATH });
  companyLinks.push(
    ...pageLinks(infoIds).map((l) =>
      l.href === "/iphone-onderdelen-kalibreren" ? { ...l, label: t("iPhone onderdelen kalibreren", "Calibrating iPhone parts") } : l,
    ),
  );
  return (
    <footer className="relative isolate overflow-hidden bg-night text-neutral-300">
      <Snow />
      <div className="container-page relative z-10 grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_1fr_1fr] lg:py-20">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-white">
            {t(
              `Reparatie van telefoons, tablets en MacBooks in ${site.address.cityShort}. Op afspraak, meestal binnen 30 minuten klaar.`,
              `Repair of smartphones, tablets and MacBooks in ${site.address.cityShort}. By appointment, usually ready within 30 minutes.`,
            )}
          </p>
          <ul className="mt-6 space-y-3 text-[0.9375rem] text-white">
            {wa && (
              <li>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 font-medium text-white transition-colors hover:text-accent-light"
                >
                  <MessageCircle className="size-4 text-accent" aria-hidden />
                  WhatsApp {site.whatsapp?.display}
                </a>
              </li>
            )}
            <li>
              <a href={site.phone.href} className="inline-flex items-center gap-3 transition-colors hover:text-accent-light">
                <Phone className="size-4 text-accent" aria-hidden />
                {site.phone.display}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 transition-colors hover:text-accent-light">
                <Mail className="size-4 text-accent" aria-hidden />
                {site.email}
              </a>
            </li>
            <li>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 transition-colors hover:text-accent-light"
              >
                <MapPin className="size-4 text-accent" aria-hidden />
                {fullAddress}
              </a>
            </li>
            {site.reviews && (
              <li>
                <a
                  href={site.reviews.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-accent-light"
                >
                  <Star className="size-4 text-accent" aria-hidden />
                  {t("Reviews op", "Reviews on")} {site.reviews.platform}
                </a>
              </li>
            )}
            {/* Kiyoh next to Google (client request 2026-10-29). */}
            {site.kiyoh && (
              <li>
                <a
                  href={site.kiyoh.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-accent-light"
                >
                  <Star className="size-4 text-accent" aria-hidden />
                  {t("Reviews op Kiyoh", "Reviews on Kiyoh")}
                </a>
              </li>
            )}
          </ul>
          {/* Payment methods (client request 2026-12-02). */}
          <PaymentLogos />
          {/* Social media (client request 2026-12-02). */}
          <p className="mt-6 text-sm font-medium text-white">{t("Volg ons", "Follow us")}</p>
          <ul className="mt-3 flex gap-2.5">
            {site.socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-accent"
                >
                  <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="currentColor" aria-hidden>
                    <path d={SOCIAL_MARKS[s.id]} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <FooterColumn
          title={t("Reparaties", "Repairs")}
          links={repairs
            // Keyboard replacement only applies to MacBooks and is rare (client request): not in the footer.
            .filter((r) => r.id !== "toetsenbord-vervangen")
            .map((r) => ({ label: localizeRepair(r, locale).name, href: repairPath(r.slug) }))}
        />
        <FooterColumn title={t("Merken", "Brands")} links={brandEntries().map((b) => ({ label: b.label, href: b.href }))} />
        <FooterColumn title={t("Meer", "More")} links={byLength(moreLinks)} />
        <FooterColumn title="Phone Repairs" links={byLength(companyLinks)} />
      </div>
      <div className="relative z-10 border-t border-white/10">
        <div className="container-page py-6 text-sm leading-relaxed text-neutral-400 md:pb-24">
          {/* One running paragraph and no blank lines, all the same size (client request 2026-12-02). */}
          {/* Disclaimer as in the footer of the current site (client request). */}
          <p>
            Copyright © {process.env.BUILD_YEAR} {site.name} | {t("Alle rechten voorbehouden", "All rights reserved")} |{" "}
            {t(
              `Alle merknamen, logo's en productnamen zijn eigendom van hun respectievelijke eigenaren. Ze worden op deze website alleen gebruikt om aan te geven welke toestellen wij repareren. ${site.name} is niet verbonden aan deze merken.`,
              `All brand names, logos and product names are property of their respective owners. They are used on this website only to identify the devices we repair. ${site.name} is not affiliated with these brands.`,
            )}{" "}
            {/* One running paragraph, no blank line in between (client request 2026-10-21). */}
            {t("Gebruik van onze website en/of onze (digitale) diensten betekent dat je onze ", "By using our website and/or our (digital) services you accept our ")}
            <a href={site.legal.terms} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent-light">
              {t("algemene voorwaarden", "terms and conditions")}
            </a>
            {t(" en ", " and ")}
            <a href={site.legal.privacy} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent-light">
              {t("privacy policy", "privacy policy")}
            </a>
            {t(" accepteert.", ".")}
          {/* Open Icecat licence (Open Content License): copyright notice, warranty disclaimer and a copy of the licence. */}
          {devices.some((d) => d.photoCredit === "icecat") && (
            <>
              {" "}
              {t("Officiële productfoto's", "Official product photos")}: Database Right data-sheet {process.env.BUILD_YEAR} Icecat. All
              rights reserved.{" "}
              {t(
                'De productfoto\'s van Open Icecat worden geleverd zoals ze zijn ("as is"), zonder enige garantie. ',
                'Open Icecat product photos are provided "as is", without warranty of any kind. ',
              )}
              <a
                href={site.legal.icecatLicense}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-accent-light"
              >
                {t("Open Icecat-licentie", "Open Icecat licence")}
              </a>
            </>
          )}{" "}
          {/* Maker credit (request 2026-11-04), directly after the licence link (client request 2026-12-14). */}
          {t("Website door:", "Website by:")}{" "}
          <a href="https://june-studio.nl/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent-light">
            JUNE Studio
          </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Longest label first, tapering to the shortest (client request, 2026-10-14). */
const byLength = (links: { label: string; href: string }[]) => [...links].sort((a, b) => b.label.length - a.label.length);

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="mb-4 text-sm font-medium text-white">{title}</p>
      <ul className="space-y-2.5 text-[0.9375rem]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-accent-light">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
