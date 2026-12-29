"use client";

import { usePathname } from "next/navigation";
import { useId } from "react";
import { useAreaPaths, useI18n } from "@/components/i18n/locale-provider";
import { localizePath, parsePublicPath } from "@/lib/i18n";
import { isLegalPath } from "@/lib/legal-paths";
import { cn } from "@/lib/utils";

// The squircle is drawn in the SVG itself: the corner-shape polyfill left the flags blank in Safari.
function Flag({ code }: { code: "nl" | "en" }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 22 22" className="size-5 shrink-0" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d="M11 0C19 0 22 3 22 11C22 19 19 22 11 22C3 22 0 19 0 11C0 3 3 0 11 0Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {code === "nl" ? (
          <>
            <rect width="22" height="7.4" fill="#ae1c28" />
            <rect y="7.3" width="22" height="7.4" fill="#fff" />
            <rect y="14.6" width="22" height="7.4" fill="#21468b" />
          </>
        ) : (
          <>
            <rect width="22" height="22" fill="#1f3a8a" />
            <path d="M0 0L22 22M22 0L0 22" stroke="#fff" strokeWidth="4" />
            <path d="M0 0L22 22M22 0L0 22" stroke="#c8102e" strokeWidth="1.5" />
            <path d="M11 0V22M0 11H22" stroke="#fff" strokeWidth="7" />
            <path d="M11 0V22M0 11H22" stroke="#c8102e" strokeWidth="4" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * NL | EN switch with flags (client request 2026-12-18): the current language is highlighted, the other one links to
 * the same page in that language. A plain anchor on purpose: the other language has a different root layout, so the
 * switch is a full page load, and prefetching across root params makes the client router refetch in a loop.
 */
export function LanguageSwitch({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { locale } = useI18n();
  const pathname = usePathname();
  const target = locale === "nl" ? "en" : "nl";
  const { nlPath } = parsePublicPath(pathname);
  // Area pages are Dutch only: link straight to where the English URL would redirect (no 301 in between).
  const toServiceArea = useAreaPaths().includes(nlPath) && target === "en";
  // The terms and privacy statement are Dutch only too.
  const toHome = target === "en" && isLegalPath(nlPath);
  const href = localizePath(toServiceArea ? "/werkgebied" : toHome ? "/" : nlPath, target);
  const chip = "inline-flex h-8 flex-1 items-center justify-center gap-2 rounded-full px-2 text-sm font-medium md:h-9 md:px-3";
  const current = (
    <span aria-current="true" className={cn(chip, "text-ink ring-1 ring-line max-sm:hidden")}>
      <Flag code={locale === "nl" ? "nl" : "en"} />
      <span className="sr-only md:not-sr-only">{locale === "nl" ? "NL" : "EN"}</span>
    </span>
  );
  const other = (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      onClick={onNavigate}
      aria-label={target === "en" ? "EN, English version of this page" : "NL, Nederlandse versie van deze pagina"}
      className={cn(chip, "text-ink-soft transition-colors hover:bg-mist hover:text-ink")}
    >
      <Flag code={target} />
      <span className="sr-only md:not-sr-only">{target === "en" ? "EN" : "NL"}</span>
    </a>
  );
  return (
    <div className={cn("inline-flex items-center gap-0.5 rounded-full p-0.5 ring-1 ring-line md:gap-1", className)}>
      {locale === "nl" ? (
        <>
          {current}
          {other}
        </>
      ) : (
        <>
          {other}
          {current}
        </>
      )}
    </div>
  );
}
