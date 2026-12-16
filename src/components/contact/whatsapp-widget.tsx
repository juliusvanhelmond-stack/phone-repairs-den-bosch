"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";
import { WHATSAPP_NOTIFY_EVENT, WhatsAppNotifyDot } from "@/components/contact/whatsapp-notify";
import { parsePublicPath } from "@/lib/i18n";
import { site, whatsappCopy, whatsappHref, whatsappMessage } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MartijnAvatar, OpeningDot, isWhatsAppOnline } from "@/components/contact/martijn-avatar";

/** Once dismissed or opened, the panel does not open by itself again in this session. */
const SEEN_KEY = "pr-whatsapp-prompt";

function readSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage blocked: the prompt may show again, which is harmless.
  }
}

/**
 * Floating WhatsApp button with the chat prompt from the current site.
 * The panel never opens by itself: once per session, after the visitor has read part of a page
 * (scroll depth) or stayed a while, a notification bullet appears on the WhatsApp button (the
 * launcher on desktop, the bottom bar on mobile; client requests 2026-10-14 and 2026-10-16).
 * Not on the appointment and contact pages, where the options are already on screen.
 */
export function WhatsAppWidget() {
  const { locale, t } = useI18n();
  const wa = whatsappCopy(locale);
  const href = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  const pathname = parsePublicPath(usePathname()).nlPath;
  const [open, setOpen] = useState(false);
  // The launcher (with its nudge animation) only appears after 6 seconds (client request 2026-12-16).
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);
  const panelId = useId();
  const titleId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    markSeen();
    // The launcher is hidden while the window is open: focus it once it is back.
    if (restoreFocus) requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!wa || pathname === "/afspraak" || pathname === "/contact" || readSeen()) return;
    const depth = pathname === "/" ? 0.55 : 0.4;
    let done = false;
    const show = () => {
      if (done || readSeen()) return;
      done = true;
      markSeen();
      // A notification bullet on the WhatsApp button instead of a panel over the page (mobile and desktop).
      window.dispatchEvent(new Event(WHATSAPP_NOTIFY_EVENT));
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= depth) show();
    };
    const timer = window.setTimeout(show, 25_000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [wa, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(document.activeElement instanceof Node && !!document.getElementById(panelId)?.contains(document.activeElement));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, panelId]);

  // The mobile bar's WhatsApp button opens this window too (client request 2026-12-15, as on ntrepair.nl).
  useEffect(() => {
    if (!wa) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-whatsapp-open]")) return;
      e.preventDefault();
      markSeen();
      setOpen((v) => !v);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [wa]);

  // "Martijn is typing" for a moment after opening, like WhatsApp itself; at once for reduced motion.
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    if (!open) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000;
    const timer = window.setTimeout(() => setTyped(true), delay);
    return () => {
      window.clearTimeout(timer);
      setTyped(false);
    };
  }, [open]);

  if (!wa || !href) return null;
  const online = open && isWhatsAppOnline();

  return (
    // On mobile the action bar holds the WhatsApp button; the prompt opens just above it.
    <div className="pointer-events-none fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      <div
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!open}
        className={cn(
          "pointer-events-auto w-[min(23rem,calc(100vw-2rem))] origin-bottom-right overflow-hidden rounded-[1.75rem] bg-mist shadow-[var(--shadow-lift)] ring-1 ring-line",
          "animate-fade-up motion-reduce:animate-none",
        )}
      >
        <div className="flex items-center justify-between gap-4 bg-accent px-6 py-5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <MartijnAvatar size={52} />
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg leading-tight font-semibold tracking-tight">
                Martijn
              </h2>
              <p className="text-sm text-white/80">Mobile Device Engineer</p>
              {/* Status under name and title, in the colour of the photo's dot (client request 2026-12-16). */}
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", online ? "bg-[#50ff78] shadow-[0_0_6px_1px_rgba(80,255,120,0.7)]" : "bg-orange-500")}
                />
                {online ? "Online" : "Offline"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => close(true)}
            aria-label={t("Sluiten", "Close")}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-black/25 transition-colors hover:bg-black/40"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div
          aria-live="polite"
          // Soft green haze with a few faint dots (client request 2026-12-15).
          className="bg-[#E7EFE9] bg-[radial-gradient(circle,#D5E2D9_1px,transparent_1.5px),radial-gradient(120%_80%_at_0%_0%,rgba(46,110,52,0.14),transparent_60%),radial-gradient(100%_90%_at_100%_100%,rgba(134,209,158,0.24),transparent_65%)] bg-[length:36px_36px,100%_100%,100%_100%] px-5 pt-5 pb-2 dark:bg-[#17251D] dark:bg-[radial-gradient(circle,#22362A_1px,transparent_1.5px),radial-gradient(120%_80%_at_0%_0%,rgba(134,209,158,0.10),transparent_60%),radial-gradient(100%_90%_at_100%_100%,rgba(46,110,52,0.30),transparent_65%)]"
        >
          {typed ? (
            <div className="max-w-full w-fit rounded-2xl rounded-tl-sm bg-white px-4 pt-2.5 pb-2 text-[#171717] shadow-sm dark:bg-[#29352E] dark:text-[#F2F4F3]">
              <p className="text-sm font-semibold text-accent-strong">Martijn</p>
              {/* The time on the last line of the message, as in WhatsApp (client request 2026-12-16). */}
              <p className="mt-0.5 flex items-end justify-between gap-3 text-[0.9375rem] leading-snug">
                <span className="whitespace-nowrap">{t("Hey, waarmee kan ik je helpen?", "Hey, how can I help you?")}</span>
                <span className="shrink-0 text-[0.6875rem] text-[#52645A] dark:text-[#AABBB0]">
                  {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "nl-NL", { hour: "2-digit", minute: "2-digit" }).format(new Date())}
                </span>
              </p>
            </div>
          ) : (
            <div className="inline-flex gap-1.5 rounded-2xl rounded-tl-sm bg-white px-4 py-3.5 shadow-sm dark:bg-[#29352E]" aria-label={t("Martijn is aan het typen", "Martijn is typing")}>
              {[0, 150, 300].map((d) => (
                <span key={d} className="size-2 animate-bounce rounded-full bg-[#52645A] motion-reduce:animate-none dark:bg-[#AABBB0]" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          )}
          <p className="mt-3 mb-1 text-[0.8125rem] text-[#171717] dark:text-[#F2F4F3]">
            {t("Ik reageer meestal binnen 10 minuten. Soms duurt het iets langer, want je chat met een echt persoon, geen AI. Ik ben dagelijks bereikbaar van 10:00 tot 20:00 uur.", "I usually reply within 10 minutes. Sometimes it takes a little longer, because you're chatting with a real person, not an AI. I'm available daily from 10:00 to 20:00.")}
          </p>
        </div>
        <div className="px-4 pt-4 pb-3">
          <a
            ref={ctaRef}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => close(false)}
            className="flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-accent text-sm font-bold tracking-wide text-white transition-colors hover:bg-accent-strong"
          >
            <MessageCircle className="size-5" aria-hidden />
            {t("App Phone Repairs", "WhatsApp Phone Repairs")}
          </a>
          <p className="mt-3 text-center text-sm text-muted">
            {t("Of bel", "Or call")}{" "}
            <a href={site.phone.href} className="font-medium text-accent-strong hover:underline">
              {site.phone.display}
            </a>
          </p>
        </div>
      </div>

      {(ready || open) && (
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t("WhatsApp-venster sluiten", "Close WhatsApp window") : wa.title}
        onClick={() => {
          if (open) return close(false);
          markSeen();
          setOpen(true);
          requestAnimationFrame(() => ctaRef.current?.focus());
        }}
        // Hidden while the window is open: its own ✕ closes it (client request 2026-12-16).
        className={`group pointer-events-auto hidden items-center gap-3 ${open ? "" : "md:flex"}`}
      >
        {/* "Hulp nodig?" left of the balloon (client request 2026-11-03); hidden while the window is open. */}
        {!open && (
          <span className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white shadow-[var(--shadow-lift)] transition-colors group-hover:bg-[#0c5a27]">
            {t("Hulp nodig?", "Need help?")}
          </span>
        )}
        <span className="wa-nudge relative grid size-14 place-items-center rounded-full bg-accent text-white shadow-[var(--shadow-lift)] ring-4 ring-white/70 transition-[transform,background-color] group-hover:scale-105 group-hover:bg-accent-strong motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          {open ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-7" aria-hidden />}
          <WhatsAppNotifyDot className="-top-1 -right-1" />
          {!open && <OpeningDot className="right-0 bottom-0" />}
        </span>
      </button>
      )}
    </div>
  );
}
