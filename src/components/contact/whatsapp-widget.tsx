"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";
import { site, whatsappCopy, whatsappHref, whatsappMessage } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MartijnAvatar, OpeningDot, useWhatsAppOnline } from "@/components/contact/martijn-avatar";
import { TodayHours } from "@/components/contact/today-hours";
import { WhatsAppLogo } from "@/components/contact/whatsapp-logo";

/**
 * Floating WhatsApp button with the chat prompt from the current site.
 * The panel never opens by itself and no notification bullet is shown (removed on client request 2026-12-16).
 */
export function WhatsAppWidget() {
  const { locale, t } = useI18n();
  const wa = whatsappCopy(locale);
  const href = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const online = useWhatsAppOnline();

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    // The launcher is hidden while the window is open: focus it once it is back.
    if (restoreFocus) requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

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
      setOpen((v) => !v);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [wa]);

  // "Martijn is typing" for a moment after opening, like WhatsApp itself; at once for reduced motion.
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    if (!open) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1300;
    const timer = window.setTimeout(() => setTyped(true), delay);
    return () => {
      window.clearTimeout(timer);
      // Only once the window has faded out, so its text does not change while closing.
      window.setTimeout(() => setTyped(false), 400);
    };
  }, [open]);

  // On mobile the page behind the open window stays put.
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 767px)").matches) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

// No nudge while the window is open (see globals.css).
  useEffect(() => {
  document.documentElement.toggleAttribute("data-wa-open", open);
  return () => document.documentElement.removeAttribute("data-wa-open");
  }, [open]);

  // The nudge plays on every visit and page refresh, not again while clicking through the site (client request 2026-12-23).
  // Kept on <html> only, so a full load starts fresh.
  useEffect(() => {
    const root = document.documentElement;
    const onEnd = (e: AnimationEvent) => {
      if (e.target instanceof Element && e.target.classList.contains("wa-nudge")) root.setAttribute("data-wa-nudged", "");
    };
    // Coming back through the browser's back button restores the old page: that is a new visit too.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      root.removeAttribute("data-wa-nudged");
      // The icons in the header, the pinned bar and this button move again (client request 2026-12-30).
      for (const icon of document.querySelectorAll<HTMLElement | SVGElement>(".phone-ring, .wa-hop, .wa-nudge")) {
        icon.style.animation = "none";
        icon.getBoundingClientRect();
        icon.style.animation = "";
      }
    };
    document.addEventListener("animationend", onEnd);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("animationend", onEnd);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

    useEffect(() => { if (!open) return; const onDown = (e: PointerEvent) => { const t = e.target; if (!(t instanceof Element) || t.closest("[data-whatsapp-open]") || document.getElementById(panelId)?.contains(t)) return; close(false); }; document.addEventListener("pointerdown", onDown); return () => document.removeEventListener("pointerdown", onDown); }, [open, close, panelId]);
if (!wa || !href) return null;

  return (
    // On mobile the action bar holds the WhatsApp button; the prompt opens just above it.
    <div className="pointer-events-none fixed right-0 bottom-[calc(65px+env(safe-area-inset-bottom))] z-50 md:right-6 md:bottom-11 lg:bottom-7">
      {/* Mobile: dim the page behind the open window; it sits flush on the action bar. */}
      <div
        aria-hidden
        onClick={() => close(false)}
        className={cn(
          "pointer-events-auto fixed inset-x-0 top-0 bottom-[calc(65px+env(safe-area-inset-bottom))] -z-10 bg-black/55 duration-200 motion-reduce:transition-none md:hidden",
          open ? "transition-opacity" : "invisible opacity-0 transition-[opacity,visibility]",
        )}
      />
      <div
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className={cn(
          "pointer-events-auto absolute right-0 bottom-0 z-10 w-[min(21rem,calc(100vw-1.5rem))] md:w-[min(23rem,calc(100vw-2rem))] origin-[calc(100%-1.75rem)_calc(100%-1.75rem)] max-h-[calc(100dvh-65px-env(safe-area-inset-bottom))] overflow-x-hidden overflow-y-auto rounded-t-[var(--radius-card)] md:rounded-[var(--radius-card)] liquid-glass [--lg-tint:55%]",
          // Grows out of the button and shrinks back into it. Visibility only takes part while closing: the link gets the focus at once.
          "motion-reduce:transition-none",
          open
            ? "transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            : "invisible translate-y-3 scale-[0.94] opacity-0 transition-[opacity,scale,translate,visibility] duration-200 ease-[cubic-bezier(0.4,0,1,1)]",
        )}
      >
        <div className="flex items-center justify-between gap-4 bg-accent/85 px-6 py-5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <MartijnAvatar size={52} showDot={false} />
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg leading-tight font-semibold tracking-tight">
                Martijn
              </h2>
              <p className="text-sm text-white">Mobile Device Engineer</p>
              {/* Status under name and title, in the colour of the photo's dot (client request 2026-12-16). */}
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-mist px-2.5 py-1 text-xs font-medium text-ink">
                <span
                  aria-hidden
                  className={cn("size-2.5 rounded-full [corner-shape:round]", online ? "bg-[#50ff78] dark:shadow-[0_0_6px_1px_rgba(80,255,120,0.6)]" : "bg-[#ff3b3b] dark:shadow-[0_0_6px_1px_rgba(255,59,59,0.6)]")}
                />
                {online ? t("Nu open", "Open now") : t("Gesloten", "Closed")}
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
          className="bg-[#E7EFE9]/60 bg-[radial-gradient(circle,#D5E2D9_1px,transparent_1.5px),radial-gradient(120%_80%_at_0%_0%,rgba(46,110,52,0.14),transparent_60%),radial-gradient(100%_90%_at_100%_100%,rgba(134,209,158,0.24),transparent_65%)] bg-[length:36px_36px,100%_100%,100%_100%] px-5 pt-5 pb-2 dark:bg-[#17251D]/60 dark:bg-[radial-gradient(circle,#22362A_1px,transparent_1.5px),radial-gradient(120%_80%_at_0%_0%,rgba(134,209,158,0.10),transparent_60%),radial-gradient(100%_90%_at_100%_100%,rgba(46,110,52,0.30),transparent_65%)]"
        >
          {/* As tall as the message from the start, so the window does not jump when it arrives. */}
          <div className="min-h-[3.8125rem]">
            {typed ? (
              <div className="w-fit max-w-full origin-top-left animate-[wa-message_0.3s_cubic-bezier(0.2,0.8,0.2,1)] rounded-2xl rounded-tl-sm bg-white px-4 pt-2.5 pb-2 text-[#1d1d1f] shadow-sm motion-reduce:animate-none dark:bg-[#29352E] dark:text-[#F2F4F3]">
                <p className="text-sm font-semibold text-accent-strong">Martijn:</p>
                {/* The time on the last line of the message, as in WhatsApp (client request 2026-12-16). */}
                <p className="mt-0.5 flex items-end justify-between gap-3 text-[0.9375rem] leading-snug">
                  <span className="whitespace-nowrap">{t("Hoi, waarmee kan ik je helpen?", "Hey, how can I help you?")}</span>
                  <span className="shrink-0 text-[0.6875rem] text-[#52645A] dark:text-[#AABBB0]">
                    {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "nl-NL", { hour: "2-digit", minute: "2-digit" }).format(new Date())}
                  </span>
                </p>
              </div>
            ) : (
              <div className="inline-flex gap-1.5 rounded-2xl rounded-tl-sm bg-white px-4 py-3.5 shadow-sm dark:bg-[#29352E]" aria-label={t("Martijn is aan het typen", "Martijn is typing")}>
                {[0, 150, 300].map((d) => (
                  <span key={d} className="size-2 animate-[wa-typing_1.2s_ease-in-out_infinite] rounded-full [corner-shape:round] bg-[#52645A] motion-reduce:animate-none dark:bg-[#AABBB0]" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            )}
          </div>
          <p className="mt-3 mb-1 text-[0.8125rem] text-[#1d1d1f] dark:text-[#F2F4F3]">
            {t("Ik reageer meestal binnen 10 minuten", "I usually reply within 10 minutes")}
          </p>
          <TodayHours period={false} onClick={() => close(false)} className="mb-1 text-[0.8125rem] text-[#1d1d1f] dark:text-[#F2F4F3]" />
        </div>
        <div className="px-4 pt-4 pb-3">
          <a
            ref={ctaRef}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => close(false)}
            className="flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-accent text-sm font-extrabold tracking-wide text-white transition-colors hover:bg-accent-deep"
          >
            <MessageCircle className="size-5" aria-hidden />
            {t("STUUR MIJ EEN WHATSAPP", "SEND ME A WHATSAPP")}
          </a>
          <p className="mt-3 text-center text-sm text-ink">
            {t("Of bel", "Or call")}{" "}
            <a href={site.phone.href} className="font-medium underline decoration-accent decoration-2 underline-offset-4">
              {site.phone.display}
            </a>
          </p>
        </div>
      </div>

      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${t("Hulp nodig? Afspraak maken?", "Need help? Book an appointment?")} ${wa.title}`}
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => ctaRef.current?.focus());
        }}
        // Makes room for the open window, whose own ✕ closes it (client request 2026-12-16).
        className={cn(
          "group pointer-events-auto hidden origin-[calc(100%-1.75rem)_50%] items-center gap-3 motion-safe:animate-[fade-up_0.6s_cubic-bezier(0.2,0.8,0.2,1)_0.5s_backwards] motion-reduce:transition-none md:flex",
          open
            ? "invisible scale-90 opacity-0 transition-[opacity,scale,visibility] duration-150 ease-out"
            : "transition-[opacity,scale] delay-75 duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        )}
      >
        {/* "Hulp nodig?" left of the button (client request 2026-11-03), white with a green outline like the header's phone button
            (client choice 2026-12-30). */}
        <span className="wa-nudge relative rounded-3xl bg-surface px-4 py-2 text-center text-sm leading-tight font-semibold text-accent-strong dark:text-ink shadow-[var(--shadow-lift)] ring-[1.5px] ring-accent-strong ring-inset transition-colors duration-200 group-hover:bg-accent group-hover:text-white group-hover:ring-accent">
          {t("Hulp nodig?", "Need help?")}
          <span className="block text-xs font-medium">{t("Afspraak maken?", "Book an appointment?")}</span>
        </span>
        <span className="wa-nudge relative grid size-14 place-items-center rounded-full bg-accent text-white shadow-[var(--shadow-lift)] ring-4 ring-accent transition-[scale,background-color,color] duration-200 ease-out group-hover:scale-105 group-hover:bg-white group-hover:text-accent group-active:scale-[0.97] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <WhatsAppLogo className="size-7.5" />
          <OpeningDot className="-top-1 -right-1" />
        </span>
      </button>
    </div>
  );
}
