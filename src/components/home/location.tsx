import { Link } from "@/components/i18n/link";
import { ArrowUpRight, CalendarCheck, Car, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getI18n } from "@/lib/i18n-server";
import { MapEmbed } from "@/components/contact/map-embed";
import { OpeningHoursList } from "@/components/contact/opening-hours";
import { fullAddress, mapsUrl, site, whatsappCopy, whatsappHref, whatsappMessage } from "@/lib/site";
import { Aura } from "@/components/ui/aura";
import { ReviewsLink } from "@/components/contact/reviews-link";
import { Skyline } from "@/components/ui/skyline";

export async function ContactDetails({ className }: { className?: string }) {
  const { locale, t } = await getI18n();
  const copy = whatsappCopy(locale);
  const wa = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  const rows = [
    ...(copy && wa
      ? [{ icon: MessageCircle, label: `WhatsApp · ${copy.hours}`, value: copy.display, href: wa, external: true }]
      : []),
    { icon: Phone, label: t("Telefoon", "Phone"), value: site.phone.display, href: site.phone.href },
    { icon: MapPin, label: t("Adres", "Address"), value: fullAddress, href: mapsUrl, external: true },
    { icon: Mail, label: "E-mail", value: site.email, href: `mailto:${site.email}` },
    // Tap to call (client request 2026-12-02).
    { icon: CalendarCheck, label: t("Afspraak", "Appointment"), value: t("Afspraak maken?", "Make an appointment?"), href: site.phone.href },
    // Starts the route in Google Maps (client request 2026-12-04).
    { icon: Car, label: t("Parkeren", "Parking"), value: t(site.parkingNote, "Free parking right outside"), href: site.navigateUrl, external: true },
  ];
  return (
    <ul className={className}>
      <li id="openingstijden" className="flex scroll-mt-28 items-start gap-4 border-b border-line py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-ink ring-1 ring-line">
          <Clock className="size-[1.125rem]" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-semibold text-ink">{t("Openingstijden (op afspraak)", "Opening hours (by appointment)")}</span>
          <OpeningHoursList className="mt-1.5 text-[0.9375rem]" />
        </span>
      </li>
      {rows.map((r) => (
        <li key={r.label} className="flex items-start gap-4 border-b border-line py-4 last:border-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-ink ring-1 ring-line">
            <r.icon className="size-[1.125rem]" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-sm text-muted">{r.label}</span>
            {r.href ? (
              <a
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group inline-flex items-center gap-1 font-medium break-words text-ink hover:text-accent"
              >
                {r.value}
                <ArrowUpRight className="size-4 text-muted group-hover:text-accent" aria-hidden />
              </a>
            ) : (
              <span className="block font-medium text-ink">{r.value}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export async function Location() {
  const { t } = await getI18n();
  return (
    <section className="relative isolate overflow-hidden py-10 lg:py-14">
      <Aura variant="soft" />
      <div className="container-page">
        <Reveal>
          <SectionHeading eyebrow={t("Locatie & contact", "Location & contact")} title={t("Kom bij ons langs op afspraak in Den Bosch", "Visit us by appointment in Den Bosch")} />
        </Reveal>
        <Skyline className="mt-10 text-accent-strong/45 lg:mt-12" title={t("Skyline van Den Bosch", "Den Bosch skyline")} />
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Reveal className="h-full">
            <MapEmbed />
          </Reveal>
          <Reveal delay={0.05}>
            <div className="rounded-[var(--radius-card)] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line sm:p-8">
              <ContactDetails />
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-accent-strong hover:text-accent"
              >
                {t("Alle contactmogelijkheden", "All ways to get in touch")}
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
              <ReviewsLink className="mt-3 flex w-fit text-[0.9375rem]" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
