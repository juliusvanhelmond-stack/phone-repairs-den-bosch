"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import { Link } from "@/components/i18n/link";
import type { notRepaired } from "@/lib/model-search";

/** What the search says for AirPods and Apple Watch: the answer of the FAQ, without its price (Martijn, 2026-12-30). */
export function NotRepaired({ device }: { device: NonNullable<ReturnType<typeof notRepaired>> }) {
  const { t } = useI18n();
  const airpods = device === "airpods";
  return (
    <>
      <span className="block font-medium text-ink">
        {airpods ? t("AirPods zijn helaas niet te repareren", "AirPods can't be repaired, unfortunately") : t("Apple Watches repareer ik helaas niet meer", "I no longer repair Apple Watches, unfortunately")}
      </span>
      <span className="mt-1 block">
        {airpods
          ? t("Je kan ze wel per stuk laten vervangen bij Apple.", "Apple can replace them one at a time.")
          : t("De reparatie met originele onderdelen is duurder dan de Apple Watch waard is.", "A repair with original parts costs more than the Apple Watch is worth.")}{" "}
        <Link href={`/veelgestelde-vragen#vraag-${airpods ? "repareren-jullie-ook-air-pods" : "repareren-jullie-ook-apple-watch"}`} className="font-medium text-accent-strong underline underline-offset-4 hover:text-accent">
          {t("Lees het antwoord", "Read the answer")}
        </Link>
      </span>
    </>
  );
}
