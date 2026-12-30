import { Fragment } from "react";
import { Link } from "@/components/i18n/link";
import { ArrowUpRight } from "lucide-react";
import type { Translate } from "@/lib/i18n";
import type { badgeLinks } from "@/lib/utils";

/**
 * "Waterschade", "Origineel", "Premium Soft OLED" and "Premium batterij" badges of a price row, each linking to its explanation page
 * (client requests 2026-11-03, 2026-12-02, 2026-12-09), on the device page and in the search (2026-12-15).
 */
export function RowBadges({ links, t, small }: { links: Partial<ReturnType<typeof badgeLinks>>; t: Translate; small?: boolean }) {
  return (
    <>
      {links.waterschade && <OriginalBadge label={t("Waterschade", "Water damage")} href={links.waterschade} small={small} />}
      {links.original && <OriginalBadge label={links.apple ? t("Origineel Apple", "Original Apple") : t("Origineel", "Original")} href={links.original} small={small} />}
      {links.originalPulled && <OriginalBadge label={links.apple ? t("Origineel Apple pulled", "Original Apple pulled") : t("Origineel pulled", "Original pulled")} href={links.originalPulled} small={small} />}
      {links.softOled && <OriginalBadge label="Premium Soft OLED" href={links.softOled} small={small} />}
      {links.premiumBattery && <OriginalBadge label={t("Premium batterij", "Premium battery")} href={links.premiumBattery} small={small} />}
    </>
  );
}

export function OriginalBadge({ label, href, small }: { label: string; href: string; small?: boolean }) {
  return (
    <>
      {/* Spacing sits after the badge (a normal space before it), so a badge that wraps starts flush with the text above. */}{" "}
      {/* A badge opens its explanation in a new tab, so the price list stays (client request 2026-12-25). */}
      <Link
        href={href}
        target="_blank"
        rel="noopener"
        className={`${small ? "relative mr-0.5 px-1.5" : "tap-target mr-1 px-2"} my-0.5 z-10 inline-flex translate-y-[-1px] items-center gap-0.5 rounded-md bg-accent-strong py-0.5 align-middle text-sm font-semibold text-white transition-colors hover:bg-accent dark:bg-[#106f31] dark:hover:bg-[#0c5a27]`}
      >
        {label}
        <ArrowUpRight className="size-3" aria-hidden />
      </Link>
    </>
  );
}

/** Price with a small raised euro sign, as on ntrepair.nl (client request 2026-12-13), in the search, on the device page (2026-12-24), on the model tiles and in every other price list (2026-12-30); prices inside a sentence stay plain. */
export function RaisedEuro({ price }: { price: string }) {
  return (
    <>
      {/* Raised where it stands: a price can read "vanaf €60" or "Op aanvraag". */}
      {price.split("€").map((part, i) =>
        i === 0 ? part : (
          <Fragment key={i}>
            <span className="mr-px align-top text-[0.78em]">€</span>
            {part.trimStart()}
          </Fragment>
        ),
      )}
    </>
  );
}
