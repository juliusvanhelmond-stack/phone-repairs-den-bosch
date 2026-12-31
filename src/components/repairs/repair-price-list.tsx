import { Link } from "@/components/i18n/link";
import { translateLabel } from "@/lib/translate-label";
import { MessageCircle, Package, Phone } from "lucide-react";
import { ContentIcon } from "@/components/repairs/icon";
import { fromPrice, getBrand, getPriceList, repairPath } from "@/lib/catalog";
import { site, whatsappHref, whatsappMessage } from "@/lib/site";
import { getI18n } from "@/lib/i18n-server";
import type { Translate } from "@/lib/i18n";
import { packDelivery, qualityText } from "@/lib/quality-text";
import { QUALITY_LINK, badgeLinks, formatEuro, priceRowNote, priceRowsDisplay, tidy } from "@/lib/utils";
import type { DeviceModel, PriceRow, RepairService } from "@/types/content";
import { repairDuration } from "@/lib/repair-duration";
import { checkmarks } from "@/components/ui/linked-text";
import { OriginalBadge, RaisedEuro, RowBadges } from "@/components/repairs/row-badges";

function priceText(row: PriceRow, t: Translate, locale: "nl" | "en") {
  if (row.amount !== null) return formatEuro(row.amount, locale);
  return row.status === "expected" ? t("Binnenkort", "Coming soon") : t("Prijs op aanvraag", "Price on request");
}

/**
 * The device's price list as published on the current site, grouped by repair category.
 * Each row is shown word for word; categories without rows are left out.
 */
export async function RepairPriceList({ device, repairs }: { device: DeviceModel; repairs: RepairService[] }) {
  const { locale, t } = await getI18n();
  const brand = getBrand(device.brandId)?.name ?? "";
  const name = device.brandId === "apple" || device.name.startsWith(brand) ? device.name : `${brand} ${device.name}`;
  const list = getPriceList(device.id);
  const groups = repairs
    .map((r) => ({ repair: r, rows: list?.rows.filter((row) => row.repairId === r.id) ?? [] }))
    .filter((g) => g.rows.length > 0);
  const accessories = list?.rows.filter((row) => row.repairId === null) ?? [];

  return (
    <div className="space-y-4">
      {groups.map(({ repair: r, rows }) => {
        const from = fromPrice(device.id, r.id);
        // "vanaf" only when the repair has more than one price (client request 2026-12-18).
        const several = new Set(rows.flatMap((row) => (row.amount === null ? [] : [row.amount]))).size > 1;
        const wa = whatsappHref(whatsappMessage({ device: name, repair: r.name, locale }));
        // iPhone battery rows explain the battery replacement on its own page (mail 2026-10-19).
        const battery = r.id === "batterij-vervangen" && device.brandId === "apple" && device.categoryId === "smartphone";
        const explainer = battery
          ? { href: "/iphone-batterij-vervanging", label: t("Uitleg over iPhone batterij vervanging", "About iPhone battery replacement") }
          : // iPhones with a choice of screens point to the comparison table (client request 2026-12-29).
            r.id === "scherm-vervangen" && rows.some((row) => row.softOled)
            ? { href: "/originele-onderdelen-phone-repairs#schermen-vergelijken", label: t("Welk scherm past bij jou?", "Which screen suits you?") }
            : null;
        return (
          <section
            key={r.id}
            // Jump target of the search: the block starts right under the header, nothing of the block above shows (client request 2026-12-22).
            id={`prijs-${r.id}`}
            aria-labelledby={`titel-${r.id}`}
            className="-scroll-mt-4 lg:-scroll-mt-2 overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 sm:px-6">
              <div className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-ink ring-1 ring-line">
                  <ContentIcon name={r.icon} className="size-5" />
                </span>
                <div>
                  <h3 id={`titel-${r.id}`} className="font-medium text-balance text-ink">
                    <Link href={battery ? "/iphone-batterij-vervanging" : repairPath(r.slug)} className="hover:text-accent">
                      {r.name}
                    </Link>{" "}
                    {t("", "for ")}
                    {tidy(name)}
                  </h3>
                  <p className="text-sm text-muted">
                    {from ? (
                      <>
                        {several && t("vanaf ", "from ")}
                        <RaisedEuro price={formatEuro(from, locale)} />
                      </>
                    ) : (
                      t("prijs op aanvraag", "price on request")
                    )}
                    {rows.length > 1 && ` · ${t(`${rows.length} opties`, `${rows.length} options`)}`}
                  </p>
                  {explainer && (
                    <Link href={explainer.href} className="mt-1 inline-block text-sm font-medium text-accent-strong underline decoration-accent/40 underline-offset-4 hover:text-accent">
                      {explainer.label}
                    </Link>
                  )}
                </div>
              </div>
              <a
                href={wa ?? site.phone.href}
                {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                // Smaller outline button, "Deze reparatie inplannen" (client requests 2026-12-06/09: the filled one was too dominant).
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent-strong ring-1 ring-accent/60 ring-inset transition-colors hover:bg-accent hover:text-white hover:ring-accent dark:text-accent-light"
                aria-label={t(
                  `Deze reparatie inplannen: ${r.name} ${name} via ${wa ? "WhatsApp" : "telefoon"}`,
                  `Schedule this repair: ${r.name.toLowerCase()} ${name} via ${wa ? "WhatsApp" : "phone"}`,
                )}
              >
                {wa ? <MessageCircle className="size-3.5" aria-hidden /> : <Phone className="size-3.5" aria-hidden />}
                {t("Deze reparatie inplannen", "Schedule this repair")}
              </a>
            </div>
            <PriceRows rows={rows} device={device} t={t} locale={locale} />
          </section>
        );
      })}

      {accessories.length > 0 && (
        <section aria-labelledby="prijs-accessoires" className="overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
          <div className="flex items-center gap-4 border-b border-line p-5 sm:px-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-ink ring-1 ring-line">
              <Package className="size-5" aria-hidden />
            </span>
            <h3 id="prijs-accessoires" className="font-medium text-ink">
              {t("Accessoires", "Accessories")}
            </h3>
          </div>
          <PriceRows rows={accessories} device={device} t={t} locale={locale} />
        </section>
      )}
    </div>
  );
}

function PriceRows({ rows, device, t, locale }: { rows: PriceRow[]; device: DeviceModel; t: Translate; locale: "nl" | "en" }) {
  const shownRows = priceRowsDisplay(rows, getBrand(device.brandId)!);
  return (
    <ul className="divide-y divide-line">
      {rows.map((row, i) => {
        const note = priceRowNote(row);
        const shown = shownRows[i];
        const dur = repairDuration(device, row);
        const links = badgeLinks({ ...row, original: shown.original }, device);
        const href = links.originalPulled ?? links.original ?? links.softOled ?? links.premiumBattery;
        // A row with a quality badge reads as in the search: its explanation, the badge under it (client request 2026-12-25).
        // A row with a text link of its own keeps its wording, so the link stays.
        const ownLink = otherLinks(row, Object.values(links)).length > 0 && !row.waterschade;
        const q = href && !ownLink ? qualityText(shown, links.apple, locale) : null;
        // A row without a known quality keeps its own wording.
        const quality = q && (q.line || q.title !== shown.label) ? q : null;
        const words = locale === "en" ? translateLabel(shown.label) : shown.label;
        const delivery = quality ? "" : packDelivery(shown.label, locale);
        return (
          <li key={`${row.label}-${i}`} className="flex items-baseline justify-between gap-6 px-5 py-3 text-base sm:px-6">
            <span className="text-ink-soft" lang={locale}>
              {/* Repair time above the description (client rules 2026-12-15, see repairDuration). */}
              {dur && (
                <span className="block text-sm font-medium uppercase text-accent-strong">
                  {t(dur.nl, dur.en)}
                  {dur.noteNl && <span className="font-normal normal-case text-muted"> {checkmarks(t(dur.noteNl, dur.noteEn ?? ""))}</span>}
                </span>
              )}
              {/* Water damage badge (switch in the CMS since 2026-12-11) links to the explanation page; no link in the
                  text then (client request 2026-12-09). */}
              {/* All badges sit under the description (client request 2026-12-25). */}
              <span className="mt-0.5 block empty:hidden">
                {quality ? (
                  <>
                    <OriginalBadge label={quality.title} href={href!} />
                    <RowBadges links={{ waterschade: links.waterschade }} t={t} />
                  </>
                ) : (
                  <RowBadges links={links} t={t} />
                )}
                {row.popular && " "}
                {row.popular && (
                  <span className="my-0.5 mr-1 inline-flex translate-y-[-1px] items-center rounded-md bg-white text-accent ring-2 ring-inset ring-accent px-2 py-0.5 align-middle text-sm font-semibold">
                    {t("Meest gekozen", "Most chosen")}
                  </span>
                )}
              </span>
              {!quality && <RowLabel row={{ ...row, label: delivery ? words.replace(/\.$/, "") : words, ...(row.waterschade || locale === "en" ? { links: [] } : {}) }} badgeHrefs={Object.values(links)} />}
              {delivery && `. ${delivery}`}
              {quality && <span className="block text-sm text-muted">{quality.line ?? words}</span>}
              {note && <span className="mt-0.5 block text-sm font-medium text-accent-strong">{t(note.nl, note.en)}</span>}
            </span>
            <span className={row.amount !== null ? "shrink-0 text-price font-bold text-ink tabular-nums" : "shrink-0 text-sm text-muted"}>
              {row.amount !== null ? <RaisedEuro price={priceText(row, t, locale)} /> : priceText(row, t, locale)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** The row's own links, except where a badge of the row already links there (client request 2026-12-25). */
function otherLinks(row: PriceRow, badgeHrefs: unknown[]) {
  return row.links?.filter((l) => !QUALITY_LINK.test(l.text) && !badgeHrefs.includes(l.href.replace(/^https:\/\/www\.phonerepairs\.nl/, ""))) ?? [];
}

/** The label with those links. */
function RowLabel({ row, badgeHrefs }: { row: PriceRow; badgeHrefs: unknown[] }) {
  // Part-quality links are carried by the badges instead (client request 2026-12-02).
  const links = otherLinks(row, badgeHrefs);
  if (!links.length) return <>{row.label}</>;
  const parts: React.ReactNode[] = [];
  let rest = row.label;
  links.forEach((link, i) => {
    const at = rest.indexOf(link.text);
    if (at < 0) return;
    parts.push(rest.slice(0, at));
    const external = /^https?:\/\//.test(link.href);
    const className = "text-accent-strong underline decoration-accent decoration-2 underline-offset-4 hover:text-accent";
    parts.push(
      external ? (
        <a key={i} href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
          {link.text}
        </a>
      ) : (
        <Link key={i} href={link.href} className={className}>
          {link.text}
        </Link>
      ),
    );
    rest = rest.slice(at + link.text.length);
  });
  parts.push(rest);
  return <>{parts}</>;
}
