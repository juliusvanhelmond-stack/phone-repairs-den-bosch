"use client";

import { useSyncExternalStore } from "react";
import { shopToday } from "@/components/contact/martijn-avatar";
import { useI18n } from "@/components/i18n/locale-provider";
import { Link } from "@/components/i18n/link";
import { cn } from "@/lib/utils";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

/** The shop's hours of the day the visitor sees this, linked to /contact (client request 2026-12-27). Browser only. */
export function TodayHours({ className, onClick, period = true }: { className?: string; onClick?: () => void; period?: boolean }) {
  const { t } = useI18n();
  const today = useSyncExternalStore(subscribe, () => shopToday(), () => undefined);
  if (!today) return null;
  return (
    <p className={cn("font-semibold", className)}>
      {t("Vandaag ", "Today ")}
      <Link href="/contact" onClick={onClick} className="text-accent-strong underline underline-offset-2">
        {today.closed ? t("gesloten", "closed") : t(`open van ${today.opens} tot ${today.closes} uur`, `open from ${today.opens} to ${today.closes}`)}
      </Link>
      {period && "."}
    </p>
  );
}
