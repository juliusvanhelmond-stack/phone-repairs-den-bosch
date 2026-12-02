import Image from "next/image";
import pinLogo from "@/assets/payment/pin.png";
import cashLogo from "@/assets/payment/contant.png";
import { getI18n } from "@/lib/i18n-server";

/* Payment logos sent by Martijn (e-mail 2 December 2026), only scaled. */

/** "Betalen met pin of contant" row for the "Goed om te weten" lists. */
export async function PaymentFact({ compact = false }: { compact?: boolean }) {
  const { t } = await getI18n();
  return (
    <li className="flex gap-3">
      <Image
        src={pinLogo}
        alt={t("Contactloos betalen", "Contactless payment")}
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        className={`${compact ? "size-7" : "size-8"} shrink-0 self-start rounded-md bg-white object-contain`}
      />
      <span>
        <span className={compact ? "block font-medium text-ink" : "block text-[0.9375rem] font-medium text-ink"}>
          {t("Betalen met pin of contant", "Pay by card or cash")}
        </span>
        <span className="block text-sm leading-relaxed text-muted">
          {t("Contactloos pinnen of contant betalen in de winkel.", "Contactless card payment or cash in the shop.")}
        </span>
      </span>
    </li>
  );
}

/** Pin and cash logos for the footer. */
export async function PaymentLogos() {
  const { t } = await getI18n();
  return (
    <div className="mt-6">
      <p className="text-sm font-medium text-white">{t("Betalen", "Payment")}</p>
      <div className="mt-3 flex items-center gap-3">
        <Image src={pinLogo} alt={t("Pin (contactloos betalen)", "Card (contactless payment)")} width={48} height={48} className="size-12 rounded-lg bg-white object-contain" />
        <Image src={cashLogo} alt={t("Contant", "Cash")} width={48} height={48} className="size-12 rounded-lg bg-white object-contain" />
        <span className="text-sm text-neutral-400">{t("Pin of contant", "Card or cash")}</span>
      </div>
    </div>
  );
}
