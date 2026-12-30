import { MessageCircle, Phone } from "lucide-react";
import { TodayHours } from "@/components/contact/today-hours";
import { getI18n } from "@/lib/i18n-server";
import { site, whatsappCopy, whatsappHref, whatsappMessage } from "@/lib/site";
import { cn, tidy } from "@/lib/utils";

/**
 * In-page version of the WhatsApp prompt (same copy as the floating widget),
 * placed where a visitor is ready to ask or book: device, repair, FAQ and local pages.
 */
export async function WhatsAppCard({
  message,
  className,
}: {
  message?: string;
  className?: string;
}) {
  const { locale, t } = await getI18n();
  const wa = whatsappCopy(locale);
  const href = whatsappHref(message ?? whatsappMessage({ locale }));
  if (!wa || !href) return null;
  return (
    <aside
      aria-label={wa.title}
      className={cn("overflow-hidden rounded-[var(--radius-card)] bg-mist shadow-[var(--shadow-soft)] ring-1 ring-line", className)}
    >
      <p className="bg-accent px-6 py-5 text-base font-semibold tracking-tight text-white">{wa.title}</p>
      <div className="p-5 sm:p-6">
        <div className="rounded-3xl rounded-bl-md bg-surface px-5 py-4 text-base leading-relaxed text-ink-soft shadow-[var(--shadow-soft)]">
          <p>{tidy(wa.intro)}</p>
          <TodayHours className="mt-2 text-balance text-ink" />
        </div>
        <div className="mt-5 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <a
            href={site.phone.href}
            // Hidden on mobile: the pinned bar already has a call button.
            className="hidden h-12 flex-auto items-center whitespace-nowrap justify-center gap-2 rounded-full px-5 font-medium text-accent-strong ring-1 ring-accent transition-colors dark:text-ink dark:ring-line-strong ring-inset hover:bg-accent hover:text-white hover:ring-accent md:inline-flex"
          >
            <Phone className="size-4" aria-hidden />
            {t("Bel", "Call")} {site.phone.display}
          </a>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 flex-auto items-center whitespace-nowrap justify-center gap-3 rounded-full bg-accent pr-4 pl-6 font-semibold text-white transition-colors hover:bg-white hover:text-accent hover:ring-1 hover:ring-accent hover:ring-inset"
          >
            WhatsApp me
            <MessageCircle className="size-5" aria-hidden />
          </a>
        </div>
      </div>
    </aside>
  );
}
