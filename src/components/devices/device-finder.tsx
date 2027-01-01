"use client";

import { BrandLabel, BrandLogo } from "@/components/devices/brand-logo";
import { MarkIcon } from "@/components/devices/brand-mark";
import { Link } from "@/components/i18n/link";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Check,
  ChevronRight,
  Info,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  SearchX,
  Timer,
  X,
} from "lucide-react";
import Image from "next/image";
import { DeviceArt } from "@/components/devices/device-art";
import { categoryPhoto, DevicePhoto } from "@/components/devices/device-photo";
import { FINDER_EVENT, type FinderEventDetail } from "@/components/home/mobile-quick-start";
import { ContentIcon } from "@/components/repairs/icon";
import { Button } from "@/components/ui/button";
import { ClearSearch } from "@/components/ui/clear-search";
import { useFinderIndex } from "@/components/devices/finder-index-store";
import { useI18n } from "@/components/i18n/locale-provider";
import type { FinderChip, FinderDevice } from "@/lib/catalog";
import { qualityText } from "@/lib/quality-text";
import { checkmarks } from "@/components/ui/linked-text";
import { repairDuration } from "@/lib/repair-duration";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { cn, formatEuro, isApple, priceRowNote, qualityOption } from "@/lib/utils";
import { notRepaired, searchDevices, orderSeries } from "@/lib/model-search";
import { NotRepaired } from "@/components/devices/not-repaired";
import { DamageLinks } from "@/components/devices/damage-links";
import { damageSearch } from "@/lib/damage-search";
import { repairSearch, withoutHalfRepairWord } from "@/lib/repair-search";

export type FinderCategory = { id: string; name: string; plural: string; description: string };
export type FinderBrand = {
  id: string;
  name: string;
  categories: string[];
  /** Name per category: Apple shows as iPhone, iPad and MacBook. */
  labels: Record<string, string>;
  /** Logo path (24×24) or null for brands with only a wordmark. */
  mark: string | null;
};

const brandName = (b: FinderBrand, categoryId?: string) => (categoryId && b.labels[categoryId]) || b.name;

export type FinderRepair = {
  id: string;
  name: string;
  summary: string;
  icon: string;
  categories: string[];
  advice: string[];
};
export type FinderContact = {
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  /** International number without "+" for wa.me links; null hides WhatsApp. */
  whatsappNumber: string | null;
};

function whatsappLink(contact: FinderContact, text: string) {
  return contact.whatsappNumber ? `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(text)}` : null;
}

type Selection = { category?: string; brand?: string; device?: string; repair?: string };
type Step = "category" | "brand" | "model" | "repair" | "result";

const STEPS: { id: Step; label: string; labelEn: string }[] = [
  { id: "category", label: "Toestel", labelEn: "Device" },
  { id: "brand", label: "Merk", labelEn: "Brand" },
  { id: "model", label: "Model", labelEn: "Model" },
  { id: "repair", label: "Reparatie", labelEn: "Repair" },
  { id: "result", label: "Prijs", labelEn: "Price" },
];

const PARAMS = { category: "categorie", brand: "merk", device: "model", repair: "reparatie" } as const;

function stepFor(sel: Selection): Step {
  if (!sel.category) return "category";
  if (!sel.brand) return "brand";
  if (!sel.device) return "model";
  if (!sel.repair) return "repair";
  return "result";
}

export function DeviceFinder({
  categories,
  brands,
  repairs,
  contact,
}: {
  categories: FinderCategory[];
  brands: FinderBrand[];
  repairs: FinderRepair[];
  contact: FinderContact;
}) {
  const { t, href } = useI18n();
  const router = useRouter();
  // Loaded after the page: keeps all prices out of the HTML. Hover, focus and touch retry a failed load.
  const { devices, failed, load, retry } = useFinderIndex();
  useEffect(load, [load]);
  const [sel, setSel] = useState<Selection>({});
  /** Part option picked in the search's quality list; the price step starts on it. */
  const [preferredOption, setPreferredOption] = useState<number | undefined>();
  const step = stepFor(sel);
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  // A model opens its own page, so visitors see three steps; the last two only show on old shared links (`?reparatie=`).
  const steps = stepIndex < 3 ? STEPS.slice(0, 3) : STEPS;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [dirty, setDirty] = useState(false);

  const deviceById = useMemo(() => new Map(devices.map((d) => [d.id, d])), [devices]);
  const category = categories.find((c) => c.id === sel.category);
  const brand = brands.find((b) => b.id === sel.brand);
  const device = sel.device ? deviceById.get(sel.device) : undefined;
  const repair = repairs.find((r) => r.id === sel.repair);

  // Restore a shared/deep-linked selection from the URL, until the visitor makes a choice.
  useEffect(() => {
    if (dirty) return;
    const params = new URLSearchParams(window.location.search);
    const next: Selection = {};
    const c = params.get(PARAMS.category);
    const b = params.get(PARAMS.brand);
    const d = params.get(PARAMS.device);
    const r = params.get(PARAMS.repair);
    const dev = d ? deviceById.get(d) : undefined;
    if (dev) {
      next.category = dev.categoryId;
      next.brand = dev.brandId;
      next.device = dev.id;
      if (r && dev.repairs.includes(r)) next.repair = r;
    } else {
      if (c && categories.some((x) => x.id === c)) next.category = c;
      if (next.category && b && brands.some((x) => x.id === b && x.categories.includes(next.category!)))
        next.brand = b;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync from the URL once the devices are loaded
    if (Object.keys(next).length) setSel(next);
  }, [brands, categories, deviceById, dirty]);

  // Keep the URL shareable without adding history entries for each step.
  useEffect(() => {
    if (!dirty) return;
    const url = new URL(window.location.href);
    for (const [key, param] of Object.entries(PARAMS)) {
      const value = sel[key as keyof Selection];
      if (value) url.searchParams.set(param, value);
      else url.searchParams.delete(param);
    }
    window.history.replaceState(window.history.state, "", url);
    headingRef.current?.focus({ preventScroll: true });
  }, [sel, dirty]);

  const update = useCallback((next: Selection) => {
    setDirty(true);
    setSel(next);
    setPreferredOption(undefined);
  }, []);

  // Shortcuts from the mobile homepage hero (client request 2026-12-06): open a device type or the model search.
  useEffect(() => {
    const onShortcut = (e: Event) => {
      const { category: id, search } = (e as CustomEvent<FinderEventDetail>).detail ?? {};
      const section = document.getElementById("toestel-zoeken");
      const behavior: ScrollBehavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (id && categories.some((c) => c.id === id)) {
        update({ category: id });
        (rootRef.current ?? section)?.scrollIntoView({ behavior, block: "start" });
        return;
      }
      if (!search) return;
      const focusInput = () => {
        const input = section?.querySelector<HTMLInputElement>("[cmdk-input]");
        if (!input) return false;
        // Focus within the tap so the phone opens its keyboard; then put the field at the top (below the sticky
        // header, via scroll-padding), so the suggestions show between it and the keyboard (client report 2026-12-07).
        input.focus({ preventScroll: true });
        input.scrollIntoView({ behavior, block: "start" });
        // iPad: the opening keyboard can cancel that scroll, so do it once more when the view shrinks.
        const again = () => input.scrollIntoView({ behavior, block: "start" });
        window.visualViewport?.addEventListener("resize", again, { once: true });
        setTimeout(() => window.visualViewport?.removeEventListener("resize", again), 1500);
        return true;
      };
      if (stepFor(sel) !== "category") {
        update({});
        requestAnimationFrame(() => requestAnimationFrame(focusInput));
      } else if (!focusInput()) {
        (rootRef.current ?? section)?.scrollIntoView({ behavior, block: "start" });
      }
    };
    window.addEventListener(FINDER_EVENT, onShortcut);
    return () => window.removeEventListener(FINDER_EVENT, onShortcut);
  }, [categories, update, sel]);

  const goBack = () => {
    if (sel.repair) update({ ...sel, repair: undefined });
    else if (sel.device) update({ category: sel.category, brand: sel.brand });
    else if (sel.brand) update({ category: sel.category });
    else update({});
  };

  /** Back to an earlier step, keeping the choices made before it. */
  const goToStep = (target: Step) => {
    if (target === "category") update({});
    else if (target === "brand") update({ category: sel.category });
    else if (target === "model") update({ category: sel.category, brand: sel.brand });
    else if (target === "repair") update({ ...sel, repair: undefined });
  };

  // Search results open the model's own page (client feedback 2026-12-18); same path as `devicePath` in catalog.ts.
  // A chosen repair also scrolls to its price block (`#prijs-<repairId>` on the device page).
  const chooseDevice = (id: string, repairId?: string) => {
    const d = deviceById.get(id);
    if (d) router.push(href(`/reparaties/${d.brandId}/${d.slug}${repairId && d.repairs.includes(repairId) ? `#prijs-${repairId}` : ""}`));
  };

  const chooseRepair = (id: string, repairId: string) => chooseDevice(id, repairId);

  const crumbs = [
    category && { label: category.name, onClick: () => update({ category: sel.category }) },
    brand && { label: brandName(brand, sel.category), onClick: () => update({ category: sel.category, brand: sel.brand }) },
    device && { label: device.name, onClick: () => update({ ...sel, repair: undefined }) },
    repair && { label: repair.name, onClick: undefined },
  ].filter(Boolean) as { label: string; onClick?: () => void }[];

  const headings: Record<Step, string> = {
    category: t("Wat wil je laten repareren?", "What would you like repaired?"),
    brand:
      category?.id === "console"
        ? t("Welk Nintendo-toestel heb je?", "Which Nintendo device do you have?")
        : t(
            `Welk merk ${category?.name.toLowerCase() ?? "toestel"} heb je?`,
            `Which ${category?.name.toLowerCase() ?? "device"} brand do you have?`,
          ),
    model: t(
      `Welk ${brand ? brandName(brand, sel.category) : ""} model heb je?`,
      `Which ${brand ? brandName(brand, sel.category) : ""} model do you have?`,
    ),
    repair: t(`Wat is er mis met je ${device?.name ?? "toestel"}?`, `What's wrong with your ${device?.name ?? "device"}?`),
    result: t(
      `${repair?.name ?? "Reparatie"} voor je ${device?.name ?? "toestel"}`,
      `${repair?.name ?? "Repair"} for your ${device?.name ?? "device"}`,
    ),
  };

  return (
    <div ref={rootRef} onPointerEnter={load} onFocusCapture={load} onTouchStart={load} className="glass scroll-mt-24 overflow-hidden rounded-[var(--radius-panel)]">
      {/* Progress */}
      <div className="flex items-center justify-between gap-4 border-b border-white/80 bg-surface/50 px-5 py-4 sm:px-8">
        <ol className="hidden items-center gap-2 md:flex" aria-label={t("Stappen", "Steps")}>
          {steps.map((s, i) => {
            const done = i < stepIndex;
            const content = (
              <>
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full text-sm font-medium",
                    i === stepIndex ? "bg-white/15" : done ? "bg-accent-soft text-accent-strong" : "bg-mist",
                  )}
                >
                  {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                {t(s.label, s.labelEn)}
              </>
            );
            const base = "flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm transition-colors";
            return (
            <li key={s.id} className="flex items-center gap-2">
              {/* Completed steps are buttons: click to go back to that step (client request). */}
              {done ? (
                <button
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={cn(base, "text-ink hover:bg-accent-soft")}
                  aria-label={t(`Terug naar stap ${i + 1}: ${s.label}`, `Back to step ${i + 1}: ${s.labelEn}`)}
                >
                  {content}
                </button>
              ) : (
                <span
                  className={cn(base, i === stepIndex ? "bg-accent text-white" : "text-muted")}
                  aria-current={i === stepIndex ? "step" : undefined}
                >
                  {content}
                </span>
              )}
              {i < steps.length - 1 && <span className="h-px w-2 bg-line lg:w-4" aria-hidden />}
            </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted md:hidden">
          {t("Stap", "Step")} {stepIndex + 1} {t("van", "of")} {steps.length} ·{" "}
          <span className="text-ink">{t(STEPS[stepIndex].label, STEPS[stepIndex].labelEn)}</span>
        </p>
        {step !== "category" && (
          <Button variant="ghost" size="sm" onClick={goBack} className="-mr-2">
            <ArrowLeft aria-hidden />
            {t("Terug", "Back")}
          </Button>
        )}
      </div>

      <div className="px-5 py-7 sm:px-8 sm:py-9">
        {crumbs.length > 0 && (
          <nav aria-label={t("Jouw keuze", "Your selection")} className="mb-4">
            <ol className="flex flex-wrap items-center gap-1 text-sm">
              <li>
                <button type="button" onClick={() => update({})} className="rounded-md text-muted hover:text-ink">
                  {t("Alle toestellen", "All devices")}
                </button>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1">
                  <ChevronRight className="size-3.5 text-line-strong" aria-hidden />
                  {c.onClick && i < crumbs.length - 1 ? (
                    <button type="button" onClick={c.onClick} className="rounded-md text-muted hover:text-ink">
                      {c.label}
                    </button>
                  ) : (
                    <span className="text-ink">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <h3
          ref={headingRef}
          tabIndex={-1}
          aria-live="polite"
          className="text-title font-semibold text-balance text-ink outline-none"
        >
          {headings[step]}
        </h3>

          <div key={step} className={cn("mt-6", dirty && "motion-safe:animate-fade-up")}>
            {step === "category" && (
              <div className="space-y-8">
                <div>
                <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {categories.map((c) => {
                    return (
                      <ChoiceCard
                        key={c.id}
                        onClick={() => update({ category: c.id })}
                        className="flex-row p-0 sm:flex-col"
                      >
                        <div className="relative flex h-auto w-24 shrink-0 items-center justify-center tone-light photo-stage overflow-hidden border-line p-2 max-sm:border-r sm:h-36 sm:w-auto sm:border-b sm:p-4">
                          {c.id === "console" ? (
                            <DeviceArt art="console" className="w-full max-w-36" />
                          ) : (
                            <Image
                              src={categoryPhoto(c.id)}
                              alt=""
                              sizes="(min-width: 640px) 16rem, 6rem"
                              className="h-full max-h-20 w-full object-contain sm:max-h-none"
                            />
                          )}
                        </div>
                        <div className="flex flex-1 items-center justify-between gap-3 p-4 sm:p-5">
                          <span>
                            <span className="block font-medium text-ink">{c.name}</span>
                            <span className="mt-0.5 block text-sm text-muted">{c.description}</span>
                          </span>

                        </div>
                      </ChoiceCard>
                    );
                  })}
                </div>
                </div>
                {/* Device choice first, model search below it (client request 2026-12-21). */}
                <div>
                  <p className="mb-3 text-sm text-muted">{t("Of zoek direct op merk, model, modelnaam of modelnummer", "Or search directly by brand, model, model name or model number")}</p>
                  <ModelSearch
                    devices={devices}
                    brands={brands}
                    failed={failed}
                    onRetry={retry}
                    onSelect={(id) => chooseDevice(id)}
                    onSelectRepair={chooseRepair}
                    placeholder={t("Zoek je merk, model of modelnummer", "Search your brand, model or model number")}
                    contact={contact}
                    dropdown
                  />
                </div>
              </div>
            )}

            {step === "brand" && category && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {brands
                  .filter((b) => b.categories.includes(category.id))
                  .map((b) => {
                    return (
                      <ChoiceCard key={b.id} onClick={() => update({ category: category.id, brand: b.id })} className="h-20 items-center justify-center p-2 text-base font-semibold tracking-tight whitespace-nowrap text-ink sm:h-24">
                        <BrandLabel brandId={b.id} name={b.id === "nintendo" ? "Nintendo Switch" : brandName(b, category.id)} mark={b.mark} />
                      </ChoiceCard>
                    );
                  })}
              </div>
            )}

            {step === "model" && category && brand && (
              <ModelSearch
                devices={devices.filter((d) => d.brandId === brand.id && d.categoryId === category.id)}
                brands={brands}
                failed={failed}
                onRetry={retry}
                onSelect={(id) => chooseDevice(id)}
                onSelectRepair={chooseRepair}
                placeholder={t(
                  `Zoek een ${brandName(brand, category.id)} model`,
                  `Search for a ${brandName(brand, category.id)} model`,
                )}
                contact={contact}
                autoFocus
              />
            )}

            {step === "repair" && device && (
              // Two smaller blocks side by side on phones, less scrolling (client request 2026-12-07).
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
                {repairs
                  .filter((r) => device.repairs.includes(r.id))
                  .map((r) => (
                    <ChoiceCard key={r.id} onClick={() => update({ ...sel, repair: r.id })} className="max-sm:p-3.5">
                      <span className="grid size-11 place-items-center rounded-xl bg-mist text-ink ring-1 ring-line transition-colors group-hover:bg-accent group-hover:text-white group-hover:ring-accent max-sm:size-9">
                        <ContentIcon name={r.icon} className="size-5 max-sm:size-[1.125rem]" />
                      </span>
                      <span className="mt-5 block font-medium text-ink max-sm:mt-3 max-sm:leading-snug">{r.name}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted max-sm:line-clamp-3 max-sm:leading-snug">{r.summary}</span>
                    </ChoiceCard>
                  ))}
                {/* For visitors who don't know what is broken: direct contact (client request 2026-12-08). */}
                <div className="flex h-full flex-col rounded-[var(--radius-card)] bg-accent-soft p-5 ring-1 ring-accent/30 max-sm:p-3.5 dark:bg-white/5 dark:ring-line">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent text-white max-sm:size-9">
                    <HelpCircle className="size-5 max-sm:size-[1.125rem]" aria-hidden />
                  </span>
                  <span className="mt-5 block font-medium text-ink max-sm:mt-3 max-sm:leading-snug">
                    {t("Ik weet niet wat er defect is", "I don't know what's broken")}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted max-sm:leading-snug">
                    {t("Neem contact met me op, ik denk graag met je mee.", "Get in touch with me, I'm happy to help you find out.")}
                  </span>
                  <span className="mt-auto flex flex-wrap gap-2 pt-4 max-sm:pt-3">
                    {whatsappLink(contact, "") && (
                      <a
                        href={whatsappLink(
                          contact,
                          t(
                            `Hoi Phone Repairs, ik weet niet wat er defect is aan mijn ${device.name}. Kun je meekijken?`,
                            `Hi Phone Repairs, I don't know what's wrong with my ${device.name}. Can you help?`,
                          ),
                        )!}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("Stuur me een WhatsApp", "Send me a WhatsApp")}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-sm font-medium text-white transition-colors hover:bg-accent-deep"
                      >
                        <MessageCircle className="size-4" aria-hidden />
                        {t("App me", "Chat")}
                      </a>
                    )}
                    <a
                      href={contact.phoneHref}
                      aria-label={t(`Bel me: ${contact.phoneDisplay}`, `Call me: ${contact.phoneDisplay}`)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-line-strong"
                    >
                      <Phone className="size-4" aria-hidden />
                      {t("Bel me", "Call")}
                    </a>
                  </span>
                </div>
              </div>
            )}

            {step === "result" && device && repair && (
              <FinderResult
                device={device}
                repair={repair}
                contact={contact}
                initialOption={preferredOption}
                brandName={(() => {
                  const b = brands.find((x) => x.id === device.brandId);
                  return b ? brandName(b, device.categoryId) : undefined;
                })()}
              />
            )}
          </div>
      </div>
    </div>
  );
}

/** "Galaxy S23" → "Samsung Galaxy S23"; Apple and already-prefixed names stay as-is. */
function fullName(d: FinderDevice, brand?: string) {
  if (!brand || d.brandId === "apple" || d.name.startsWith(brand)) return d.name;
  return `${brand} ${d.name}`;
}

function ChoiceCard({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex h-full w-full flex-col items-stretch justify-start overflow-hidden rounded-[var(--radius-card)] bg-surface p-5 text-left ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] hover:ring-line-strong focus-visible:ring-2 focus-visible:ring-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** The most asked-for repairs, shown with their "vanaf" price in the search results (client request 2026-12-07). */
const QUICK_REPAIRS = [
  { id: "scherm-vervangen", nl: "Scherm", en: "Screen" },
  { id: "batterij-vervangen", nl: "Batterij", en: "Battery" },
] as const;
/** Last chip, after the charging port (client request 2026-12-25). */
const BACK_COVER = { id: "achterkant-vervangen", nl: "Achterkant", en: "Back cover" } as const;
/** Single-colour marks like the brand band: black, white in the dark theme (client request 2026-12-18). */
const BRAND_LOGO_COLORS: Record<string, string> = {
  apple: "text-black dark:text-white",
  oneplus: "text-black dark:text-white",
  huawei: "text-black dark:text-white",
  xiaomi: "text-black dark:text-white",
  motorola: "text-black dark:text-white",
  nintendo: "text-black dark:text-white",
  microsoft: "text-black dark:text-white",
};

/** Brand logos supplied by the client as an image (original artwork, own colours). */
const BRAND_LOGO_IMAGES: Record<string, { src: string; className: string }> = {
  samsung: { src: "/brand/samsung-logo.png", className: "h-4 dark:invert" }, // wide black wordmark, white in the dark theme
  vivo: { src: "/brand/vivo-logo-v2.png", className: "h-4 dark:invert" }, // black wordmark, white in the dark theme
  asus: { src: "/brand/asus-logo-v2.png", className: "h-4 dark:invert" }, // black wordmark, white in the dark theme
  realme: { src: "/brand/realme-logo-v2.png", className: "h-4 dark:invert" }, // black wordmark, white in the dark theme
  honor: { src: "/brand/honor-logo.png", className: "h-3.5 dark:invert" },
  poco: { src: "/brand/poco-logo-v2.png", className: "h-3.5 dark:invert" }, // black wordmark, white in the dark theme
  nokia: { src: "/brand/nokia-logo.png", className: "h-3.5 dark:invert" },
  oppo: { src: "/brand/oppo-logo-v2.png", className: "h-4 dark:invert" }, // black wordmark, white in the dark theme
  google: { src: "/brand/pixel-logo-v2.png", className: "h-5 dark:invert" },
  sony: { src: "/brand/sony-logo.png", className: "h-3.5 dark:invert" }, // black wordmark, white in the dark theme
  lenovo: { src: "/brand/lenovo-logo.png", className: "h-4 dark:invert" }, // black logo, white in the dark theme
};

/** A fourth chip, charging ports only: every brand and iPhone, not iPad or MacBook (client requests 2026-12-18 and 2026-12-24). */
const CHARGING_PORT = { id: "oplaadpoort-repareren", nl: "Oplaadpoort", en: "Charging port" } as const;
/** Chip names for foldables: a book-style fold has an outer screen, a flip a cover screen. */
const FOLD_LABELS = (d: FinderDevice): Record<FinderChip["id"], { nl: string; en: string }> => ({
  buiten: d.art === "phone-flip" ? { nl: "Buitenscherm", en: "Cover screen" } : { nl: "Buitenscherm", en: "Outer screen" },
  binnen: { nl: "Binnenscherm", en: "Inner screen" },
  batterij: { nl: "Batterij", en: "Battery" },
  achterkant: { nl: "Achterkant", en: "Back cover" },
  oplaadpoort: { nl: "Oplaadpoort", en: "Charging port" },
});
/** The repair's name as on the price list the chip links to (client request 2026-12-18). */
const REPAIR_HEADINGS: Record<string, { nl: string; en: string }> = {
  "scherm-vervangen": { nl: "Scherm vervangen", en: "Screen replacement" },
  "batterij-vervangen": { nl: "Batterij vervangen", en: "Battery replacement" },
  "achterkant-vervangen": { nl: "Achterkant vervangen", en: "Back cover replacement" },
  "oplaadpoort-repareren": { nl: "Oplaadpoort vervangen", en: "Charging port replacement" },
  "camera-repareren": { nl: "Camera vervangen", en: "Camera replacement" },
  "toetsenbord-vervangen": { nl: "Toetsenbord vervangen", en: "Keyboard replacement" },
};
const repairHeading = (id: string) => REPAIR_HEADINGS[id] ?? { nl: "Overige reparaties", en: "Other repairs" };
/** An iPhone's full midframe row replaces the back and the frame, its heading says so (client request 2026-12-25). */
function frameHeading(row: PriceOption | undefined, device: FinderDevice) {
  return row && isApple(device) && /^volledig midframe/i.test(row.label)
    ? { nl: "Achterkant & frame vervangen", en: "Back cover & frame replacement" }
    : null;
}

export function ModelSearch({
  devices,
  brands,
  failed,
  onRetry,
  onSelect,
  onSelectRepair,
  placeholder,
  contact,
  dropdown = false,
  autoFocus = false,
  compact = false,
  hero,
}: {
  /** Empty while the list is loading. */
  devices: FinderDevice[];
  brands: FinderBrand[];
  /** The device list could not be loaded. */
  failed: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
  /** A price in a result: straight to the price step of that repair. */
  onSelectRepair: (id: string, repairId: string, option?: number) => void;
  placeholder: string;
  contact: FinderContact;
  dropdown?: boolean;
  autoFocus?: boolean;
  /** Smaller field for device pages; its results open below it. */
  compact?: boolean;
  /** Homepage hero look (title + hint beside a search icon, Zoek button); results open below it. */
  hero?: { title: string; hint: string; button: string };
}) {
  const { t, href } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState("");
const [dismissed, setDismissed] = useState(false);
// Loupe tapped with an empty field: the newest phones per brand (client request 2026-12-22, 2 per brand).
const [showLatest, setShowLatest] = useState(false);
const boxRef = useRef<HTMLDivElement>(null);
useEffect(() => { const out = (e: Event) => { const t = e.target as Element; if (!t.closest("[data-loupe],[cmdk-list]")) setShowLatest(false); /* the quality menu is portalled outside the box */ if (!boxRef.current?.contains(t) && !t.closest("[data-radix-popper-content-wrapper]")) setDismissed(true); }; document.addEventListener("pointerdown", out); return () => document.removeEventListener("pointerdown", out); }, []);
  const brandById = useMemo(() => new Map(brands.map((b) => [b.id, b])), [brands]);
  const labelOf = useCallback(
    (d: FinderDevice) => {
      const b = brandById.get(d.brandId);
      return b ? brandName(b, d.categoryId) : "";
    },
    [brandById],
  );
  const searchable = useMemo(
    () =>
      devices.map((d) => ({
        ...d,
        brandNames: [...new Set([brandById.get(d.brandId)?.name ?? "", labelOf(d)].filter(Boolean))],
      })),
    [devices, brandById, labelOf],
  );
  const latest = useMemo(
    () => brands.flatMap((b) => devices.filter((d) => d.brandId === b.id && d.categoryId === "smartphone" && d.art !== "phone-foldable" && !/fold|flip/i.test(d.name)).slice(0, 2)),
    [brands, devices],
  );
  const damage = useMemo(() => damageSearch(query), [query]);
  const wanted = useMemo(() => repairSearch(damage.rest), [damage]);
  const refused = notRepaired(query);
  const results = useMemo(() => {
    if (dismissed) return null;
    if (!query.trim()) return showLatest ? latest : null;
    if (!wanted.rest || refused) return [];
    const found = searchDevices(searchable, wanted.rest);
    const start = found.length ? null : withoutHalfRepairWord(wanted.rest);
    return start ? searchDevices(searchable, start) : found;
  }, [searchable, query, wanted, refused, dismissed, showLatest, latest]);
  const showList = !dropdown || results !== null;
  // A new query starts at the best match: the highlighted row (and so the scroll position) of the previous query
  // must not carry over, or the list opens halfway down and hides the first results.
  const [picked, setPicked] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const links = results === null || refused ? [] : damage.links;
  const firstId = links[0]?.path ?? results?.[0]?.id ?? "";
  const active = links.some((l) => l.path === picked) || results?.some((r) => r.id === picked) ? picked : firstId;
  const typed = (v: string) => {
    setQuery(v);
    setShowLatest(false);
    setPicked("");
    setDismissed(false);
  };
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [query]);
  // The page moves just far enough to show the whole list between the header and the pinned bar (Martijn, 2026-12-31).
  useEffect(() => {
    if (results) boxRef.current?.scrollIntoView({ block: "nearest" });
  }, [results]);

  const groups = useMemo(() => {
    const map = new Map<string, FinderDevice[]>();
    for (const d of devices) map.set(d.series, [...(map.get(d.series) ?? []), d]);
    return orderSeries([...map.keys()]).map((s) => [s, map.get(s)!] as const);
  }, [devices]);

  const row = (d: FinderDevice) => (
    <ModelRow
      key={d.id}
      contact={contact}
      device={d}
      name={dropdown ? fullName(d, labelOf(d)) : d.name}
      brand={labelOf(d)}
      mark={brandById.get(d.brandId)?.mark ?? null}
      markColor={BRAND_LOGO_COLORS[d.brandId]}
      markImage={BRAND_LOGO_IMAGES[d.brandId]}
      focus={wanted.repairId}
      onSelect={() => (wanted.repairId ? onSelectRepair(d.id, wanted.repairId) : onSelect(d.id))}
      onSelectRepair={(repairId, option) => onSelectRepair(d.id, repairId, option)}
    />
  );

  return (
    <Command
      label={t("Zoek je model", "Find your model")} ref={boxRef}
      value={active}
      onValueChange={setPicked}
      loop
      // Enter on a button or link inside the search is for that button: the list would otherwise take it and open its own row.
      onKeyDownCapture={(e) => { if (e.key === "Enter" && (e.target as Element).closest("button,a")) e.stopPropagation(); }}
      // Matching and order are ours (src/lib/model-search.ts): words in order, cheapest model first.
      shouldFilter={false}
      // Sized like the search on ntrepair.nl (client request 2026-12-13); dark in the dark theme (client request 2026-12-16).
      className={cn(
        "relative rounded-2xl bg-surface text-ink shadow-[var(--shadow-lift)] ring-1 ring-field focus-within:ring-2 focus-within:ring-accent-strong",
        hero ? "rounded-2xl ring-2 ring-accent focus-within:ring-4 focus-within:ring-accent-strong" : compact ? "rounded-2xl" : "overflow-hidden",
      )}
    >
      {hero ? (
        <div onClick={(e) => { if (!(e.target as Element).closest("button")) e.currentTarget.querySelector("input")?.focus(); }} className="relative flex cursor-text items-center gap-3.5 py-4.5 pl-5 pr-3.5 md:py-3.5">
          <div className="@container min-w-0 flex-1"><div className="flex flex-col @[22rem]:flex-row @[22rem]:items-baseline @[22rem]:gap-1.5">
            <Command.Input
              value={query}
              onValueChange={typed}
              onFocus={() => setDismissed(false)}
              placeholder={hero.title}
              aria-label={hero.title}
              className={cn("block h-7 bg-transparent text-base font-semibold text-ink outline-none placeholder:text-ink md:font-medium", query ? "w-full" : "w-full @[22rem]:w-[7em] @[22rem]:shrink-0 supports-[field-sizing:content]:@[22rem]:w-auto supports-[field-sizing:content]:@[22rem]:[field-sizing:content]")}
            />
            {!query && (
              // Title and examples share one line (on very narrow screens the examples go below it); the last example drops out when the row is too narrow.
              <span className="block min-w-0 truncate text-sm text-muted">
                {hero.hint.slice(0, hero.hint.lastIndexOf(","))}
                <span className="hidden @[30.5rem]:inline">{hero.hint.slice(hero.hint.lastIndexOf(","))}</span>
              </span>
            )}
          </div></div>
          {query && (
            <button type="button" aria-label={t("Zoekveld wissen", "Clear search")} onClick={() => typed("")} className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong hover:bg-accent hover:text-white">
              <X className="size-4" aria-hidden />
            </button>
          )}
          <button type="button" data-loupe tabIndex={-1} aria-label={hero.button} onClick={(e) => { if (!query.trim()) { setShowLatest(true); setDismissed(false); } e.currentTarget.parentElement?.querySelector("input")?.focus(); }} className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-white transition-colors hover:bg-accent-deep">
            <Search className="size-5" aria-hidden />
          </button>
        </div>
      ) : (
      <div className="relative flex cursor-text items-center pl-4 sm:pl-[1.125rem]" onClick={(e) => e.currentTarget.querySelector("input")?.focus()}>
        <Search className="size-5 shrink-0 text-[#6e6e73] dark:text-[#a3a3a3]" aria-hidden />
        <Command.Input
          value={query}
          onValueChange={typed}
          placeholder={placeholder}
          autoFocus={autoFocus} onFocus={() => setDismissed(false)}
          className={cn("w-full truncate bg-transparent pl-3 text-base font-medium text-ink outline-none placeholder:text-[#6e6e73] max-sm:placeholder:text-sm dark:placeholder:text-[#a3a3a3]", compact ? "h-11" : "h-[3.25rem]", query ? "pr-14" : "pr-2 sm:pr-4")}
        />
        {query && <ClearSearch onClear={() => typed("")} />}
      </div>
      )}
      {/* Always mounted so the input's aria-controls points at an existing list. */}
      <Command.List
          ref={listRef}
          label={t("Zoekresultaten", "Search results")}
          hidden={!showList}
          className={cn(
            // No overscroll-contain: with the pointer on a list that fits, the page would not scroll at all.
            "max-h-[clamp(14rem,100svh-18rem,40rem)] overflow-y-auto border-[#eee] [scrollbar-width:thin] dark:border-line",
            compact || hero ? "mt-2 rounded-2xl border bg-surface shadow-[var(--shadow-lift)]" : "border-t",
          )}
        >
          {links.length > 0 && (
            <div className="divide-y divide-[#eee] border-b border-[#eee] dark:divide-line dark:border-line">
              <DamageLinks links={links} onSelect={(path) => router.push(href(path))} />
            </div>
          )}
          {devices.length === 0 &&
            (failed ? (
              <LoadError text={t("De toestellen konden niet worden geladen.", "The devices could not be loaded.")} onRetry={onRetry} contact={contact} />
            ) : (
              <div role="status">
                <span className="sr-only">{t("Toestellen laden", "Loading devices")}</span>
                {/* Same height as ModelRow, so the list does not jump when the devices arrive. */}
                <div aria-hidden className="divide-y divide-line">
                  {["w-40", "w-52", "w-36", "w-48", "w-44"].map((w) => (
                    <div key={w} className="px-3 py-1.5">
                      <div className="flex h-[3.5625rem] items-center gap-2.5">
                        <span className="skeleton h-full w-[2.6875rem]" />
                        <span className={`skeleton h-5 ${w}`} />
                      </div>
                      <span className="skeleton mt-1.5 h-6 w-3/4" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          {devices.length > 0 && wanted.asked && !wanted.rest && (
            <div className="px-6 py-8 text-center">
              <p className="font-medium text-ink">{t("Welk toestel heb je?", "Which device do you have?")}</p>
              <p className="mt-1 text-sm text-muted">
                {t("Typ je model erbij, bijvoorbeeld “iPhone 15 scherm”. Dan zie je meteen de prijs.", "Add your model, for example “iPhone 15 screen”, and you see the price right away.")}
              </p>
              {wanted.repairId && (
                <Button asChild size="sm" variant="secondary" className="mt-4">
                  <Link href={`/reparatie/${wanted.repairId}`}>
                    {t("Meer over", "More about")} {t(repairHeading(wanted.repairId).nl, repairHeading(wanted.repairId).en).toLowerCase()}
                  </Link>
                </Button>
              )}
            </div>
          )}
          {devices.length > 0 && refused && (
            <Command.Empty role="status" className="px-6 py-8 text-center text-sm text-muted">
              <NotRepaired device={refused} />
            </Command.Empty>
          )}
          {devices.length > 0 && !refused && !(wanted.asked && !wanted.rest) && <Command.Empty className="flex flex-col items-center px-6 py-10 text-center">
            <SearchX className="size-8 text-line-strong" aria-hidden />
            <p className="mt-3 font-medium text-ink">
              {t("Geen model gevonden voor", "No model found for")} “{wanted.rest || query}”
            </p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {t(
                "Staat je toestel er niet tussen? De kans is groot dat ik je toch kan helpen.",
                "Device not listed? There's a good chance I can still help you.",
              )}{" "}
              <Link href="/bijzondere-merken-reparatie" className="font-medium text-accent-strong underline underline-offset-4 hover:text-accent">
                {t("Bekijk bijzondere merken", "See other brands")}
              </Link>
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {contact.whatsappNumber && (
                <Button asChild size="sm">
                  <a
                    href={whatsappLink(
                      contact,
                      t(`Hoi Phone Repairs, kun je mijn ${query} repareren?`, `Hi Phone Repairs, can you repair my ${query}?`),
                    )!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden /> WhatsApp me
                  </a>
                </Button>
              )}
              <Button asChild size="sm" variant={contact.whatsappNumber ? "secondary" : "primary"}>
                <a href={contact.phoneHref}>
                  <Phone aria-hidden /> {t("Bel", "Call")} {contact.phoneDisplay}
                </a>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <a href={`mailto:${contact.email}`}>
                  <Mail aria-hidden /> {t("Mail me", "E-mail me")}
                </a>
              </Button>
            </div>
          </Command.Empty>}
          {results !== null ? (
            results.length > 0 && (
              <>
                {/* "Tik op je model · 4 modellen", as on telefoonmaken.nl (client request 2026-12-07). */}
                <div className="flex items-center justify-between gap-3 border-b border-[#eee] px-4 py-3 text-sm text-muted dark:border-line">
                  <span>
                    {t("Tik op je model", "Tap your model")}
                    {wanted.repairId && ` · ${t(repairHeading(wanted.repairId).nl, repairHeading(wanted.repairId).en)}`}
                  </span>
                  <span className="font-medium text-ink tabular-nums" aria-live="polite">
                    {results.length === 1 ? t("1 model", "1 model") : t(`${results.length} modellen`, `${results.length} models`)}
                  </span>
                </div>
                <div className="divide-y divide-[#eee] dark:divide-line">{results.map(row)}</div>
              </>
            )
          ) : (
            /* The global search renders its 800+ options only once the visitor types. */
            showList &&
            groups.map(([group, items]) => (
              <Command.Group
                key={group}
                heading={group}
                className="[&_[cmdk-group-items]]:divide-y [&_[cmdk-group-items]]:divide-[#eee] dark:[&_[cmdk-group-items]]:divide-line [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase"
              >
                {items.map(row)}
              </Command.Group>
            ))
          )}
        </Command.List>
    </Command>
  );
}

/** A list that did not load: what went wrong, try again, or ask the shop (no contact: the step has its own WhatsApp button). */
function LoadError({ text, onRetry, contact }: { text: string; onRetry: () => void; contact?: FinderContact }) {
  const { t } = useI18n();
  const wa = contact && whatsappLink(contact, t("Hoi Phone Repairs, wat kost de reparatie van mijn ", "Hi Phone Repairs, what does it cost to repair my "));
  return (
    <div role="alert" className="px-4 py-6 text-center">
      <p className="font-medium text-ink">{text}</p>
      <p className="mt-1 text-sm text-muted">
        {t("Kijk of je internet hebt en probeer het opnieuw, of vraag de prijs aan mij.", "Check your internet connection and try again, or ask me for the price.")}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={onRetry}>
          <RotateCcw aria-hidden /> {t("Opnieuw proberen", "Try again")}
        </Button>
        {wa && (
          <Button asChild variant="secondary">
            <a href={wa} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden /> WhatsApp me
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

/** One model in the search: the row opens the model, its prices open that repair's price step. */
function ModelRow({
  contact,
  device: d,
  name,
  brand,
  mark,
  markColor,
  markImage,
  focus,
  onSelect,
  onSelectRepair,
}: {
  contact: FinderContact;
  device: FinderDevice;
  name: string;
  brand: string;
  /** Brand logo path (24×24), null for brands without one. */
  mark: string | null;
  /** Tailwind classes giving the logo its original brand colour. */
  markColor?: string;
  /** Logo image that replaces the vector mark. */
  markImage?: { src: string; className: string };
  /** Repair typed in the search ("scherm"): its price comes first and stands out. */
  focus?: string;
  onSelect: () => void;
  onSelectRepair: (repairId: string, option?: number) => void;
}) {
  const { t } = useI18n();
  const base = [...QUICK_REPAIRS, ...(d.brandId !== "apple" || d.categoryId === "smartphone" ? [CHARGING_PORT] : []), BACK_COVER];
  // Foldables: outer screen, inner screen, battery, back (client request 2026-12-18); the rest as before.
  const usual: { id: string; nl: string; en: string; chip?: FinderChip; multi: boolean }[] = d.chips
    ? d.chips
        .filter((c) => c.id !== "oplaadpoort" || base.includes(CHARGING_PORT))
        .map((c) => ({ id: c.repairId, ...FOLD_LABELS(d)[c.id], chip: c, multi: c.multi }))
    : base.filter((r) => d.prices[r.id]).map((r) => ({ ...r, multi: !!d.multi[r.id] }));
  const asked = usual.filter((r) => r.id === focus);
  if (focus && !asked.length && d.prices[focus]) {
    const { nl, en } = repairHeading(focus);
    asked.push({ id: focus, nl: nl.replace(/ (vervangen|reparaties)$/, ""), en: en.replace(/ (replacement|repairs)$/, ""), multi: !!d.multi[focus] });
  }
  const quick = [...asked, ...usual.filter((r) => r.id !== focus)];
  // The repair asked for is on the list without an amount: say so instead of leaving it out.
  const onRequest = focus && !d.prices[focus] && d.options[focus] ? repairHeading(focus) : null;
  // "+N" for the other repairs, as on gefixt.nl (client mail 2026-12-08): their price rows (at least one each).
  const shown = new Set<string>(base.map((r) => r.id));
  const more = d.repairs.filter((id) => !shown.has(id)).reduce((n, id) => n + Math.max(d.options[id] ?? 0, 1), 0);
  return (
    <div className="py-1.5 transition-colors has-[[data-selected=true]]:bg-[#f5f5f7] dark:has-[[data-selected=true]]:bg-white/5">
      <Command.Item value={d.id} onSelect={onSelect} className="group flex cursor-pointer items-center gap-2.5 px-3">
        <span className="grid h-[3.5625rem] w-[2.6875rem] shrink-0 place-items-center">
          {/* The model's own photo, for every brand (client request 2026-11-06). */}
          {d.photo ? (
            <span className="relative block h-full w-full overflow-hidden">
              <Image src={d.photo} alt="" fill sizes="43px" className="object-contain" />
            </span>
          ) : (
            <DeviceArt art={d.art} className={d.art === "laptop" ? "w-[2.6875rem]" : d.art.startsWith("tablet") || d.art === "phone-foldable" ? "w-9" : "w-6"} />
          )}
        </span>
        <span className={cn("flex min-w-0 flex-1 items-center leading-[1.45]", markImage ? "gap-2" : "gap-0.5")}>
          {/* Icon marks sit left of the name on one line, wordmarks stand alone; the name is larger but not bold, same colour as the icon (client request 2026-12-18). */}
          <span className={cn("flex shrink-0 gap-0.5 text-accent dark:text-accent-light", markImage ? "flex-col items-start" : "flex-row items-center gap-1")}>
            {markImage ? (
              <span className="text-ink">
                <BrandLogo brandId={d.brandId} name={brand} height={d.brandId === "google" ? 20 : d.brandId === "samsung" || d.brandId === "oppo" || d.brandId === "vivo" || d.brandId === "asus" || d.brandId === "realme" ? 16 : 14}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 20px logo, already scaled */}
                  <img src={markImage.src} alt="" className={cn("w-auto max-w-none shrink-0", markImage.className)} />
                </BrandLogo>
              </span>
            ) : mark && (
              <MarkIcon src={mark} className={markColor} />
            )}
            {/* The logo already shows the name for these brands (client request 2026-12-18). */}
            {!(markImage && d.brandId !== "motorola" && d.brandId !== "google") && <span className={cn("text-base tracking-wide", markImage ? "font-medium" : "font-bold", !markImage && markColor)}>{brand}</span>}
          </span>
          <span className={cn("min-w-0 font-bold text-ink", markImage ? "text-base" : "text-base")}>{d.name.startsWith(`${brand} `) ? d.name.slice(brand.length + 1) : d.name}</span>
        </span>
        {/* "Prijzen" with a clear arrow on the right (client request 2026-12-07). */}
        <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-accent-strong">
          {/* Arrow only on narrow phones: the label no longer fits next to a wide logo (iPhone Duo, 2026-12-18). */}
          <span className="hidden min-[26rem]:inline">{t("Prijzen", "Prices")}</span>
          <span className="grid size-8 place-items-center rounded-full bg-accent-soft transition-colors group-hover:bg-accent group-hover:text-white">
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </span>
      </Command.Item>
      {(quick.length > 0 || onRequest) && (
        // Siblings of the option, not inside it: buttons nested in an option are not allowed (a11y).
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-3">
          {/* "Scherm vanaf €…" in the client's words (mail 2026-12-07): each price is the lowest of that repair. */}
          {/* One bold "Vanaf" in front of every row, in both searches (client choice 2026-12-20; before: per chip when a price is fixed). */}
          {onRequest && focus && (
            <button
              type="button"
              onClick={() => onSelectRepair(focus)}
              className="h-6 rounded-md bg-accent px-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t(`${onRequest.nl.replace(/ (vervangen|reparaties)$/, "")}: prijs op aanvraag`, `${onRequest.en.replace(/ (replacement|repairs)$/, "")}: price on request`)}
            </button>
          )}
          {quick.length > 0 && <span className="text-sm font-bold text-muted">{t("Vanaf", "From")}</span>}
          {quick.map((r) => {
            // One price row: nothing to choose, the chip goes straight to that repair on the model page (client request 2026-12-22).
            const single = (r.chip?.rows ?? d.options[r.id]) === 1;
            return (
            <QualityPicker
              key={r.chip?.id ?? r.id}
              contact={contact}
              device={d}
              repairId={r.id}
              chip={r.chip}
              heading={
                r.chip && (r.chip.id === "buiten" || r.chip.id === "binnen")
                  ? t(`${r.nl} vervangen`, `${r.en} replacement`)
                  : t(REPAIR_HEADINGS[r.id]?.nl ?? r.nl, REPAIR_HEADINGS[r.id]?.en ?? r.en)
              }
              label={t(r.nl, r.en)}
              single={single}
              strong={r.id === focus}
              ariaLabel={t(
                `${r.nl} ${name}: ${r.multi ? "vanaf " : ""}${formatEuro(r.chip?.from ?? d.prices[r.id])}, ${single ? "bekijk de reparatie" : "bekijk de kwaliteiten"}`,
                `${r.en} ${name}: ${r.multi ? "from " : ""}${formatEuro(r.chip?.from ?? d.prices[r.id])}, ${single ? "view the repair" : "see the part qualities"}`,
              )}
              onPick={(option) => onSelectRepair(r.id, option)}
            />
            );
          })}
          {more > 0 && (
            <button
              type="button"
              onClick={onSelect}
              aria-label={t(`Nog ${more} reparaties voor ${name}`, `${more} more repairs for ${name}`)}
              className="h-6 rounded-md bg-accent/10 px-2.5 text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-white focus-visible:ring-2 focus-visible:ring-accent dark:bg-white/10 dark:text-accent-light"
            >
              +{more}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** "Onderdeelkwaliteit" value, without the repair name: the shop's own pack wording, pulled stays pulled (client request 2026-12-15). */
function partQuality(row: PriceOption, apple: boolean) {
  const { title } = qualityOption(row);
  if (title === "Origineel pulled") return qualityOption(row, apple).title;
  if (title === "Premium Soft OLED" || title === "Premium batterij" || title === "Origineel Refurbished") return title;
  if (apple && title === "Origineel") return "Origineel Apple service pack";
  const pack = /(origineel )?([a-z]+ )?service ?pack/i.exec(row.label)?.[0];
  return pack ? (/^origineel/i.test(pack) ? pack : `origineel ${pack}`).replace(/^o/, "O") : "Origineel service pack";
}

/** The same value in English: only "Origineel" and "batterij" are Dutch words. */
function partQualityEn(row: PriceOption, apple: boolean) {
  return partQuality(row, apple).replace(/^Origineel/, "Original").replace("Premium batterij", "Premium battery");
}

/** The finder spells out an original Apple part's quality name in full (client request 2026-12-25); the price list badge stays short. */
function finderTitle(title: string) {
  return /^Origin(eel|al) Apple$/.test(title) ? `${title} service pack` : title;
}

/** A part option as heading, part and explanation (client request 2026-12-13). */
function QualityText({ row, device, small, children }: { row: PriceOption; device: FinderDevice; small?: boolean; children?: ReactNode }) {
  const { t, locale } = useI18n();
  const q = qualityText(row, isApple(device), locale);
  const dur = repairDuration(device, row);
  return (
    <>
      <span className={cn("block font-semibold text-ink", small ? "text-sm" : "text-base")}>
        {finderTitle(q.title)}
        {children}
      </span>
      {/* Repair time per row (client rules 2026-12-15, see repairDuration). */}
      {dur && (
        <span className="block text-sm font-medium uppercase text-accent-strong">
          {t(dur.nl, dur.en)}
          {dur.noteNl && <span className="font-normal normal-case text-muted"> {checkmarks(t(dur.noteNl, dur.noteEn ?? ""))}</span>}
        </span>
      )}
      {q.line && <span className="mt-0.5 block text-sm text-muted">{q.line}</span>}
      {!q.line && q.part && <span className="block text-sm text-muted">{q.part}</span>}
    </>
  );
}

/**
 * A "vanaf" price in the search results that opens the part qualities of that repair with their prices, as on
 * ntrepair.nl (client request 2026-12-09). The rows and badges are the shop's own (never written here); a choice
 * opens the price step on that option.
 */
function matchesChip(r: PriceOption, chip?: FinderChip) {
  return !chip || ((!chip.include || new RegExp(chip.include, "i").test(r.label)) && (!chip.exclude || !new RegExp(chip.exclude, "i").test(r.label)));
}

function QualityPicker({
  contact,
  device,
  repairId,
  chip,
  heading,
  label,
  ariaLabel,
  single,
  strong,
  onPick,
}: {
  contact: FinderContact;
  device: FinderDevice;
  repairId: string;
  /** Foldable chip: only the rows it covers, with their own lowest price. */
  chip?: FinderChip;
  /** Repair name shown above the part quality. */
  heading?: string;
  label: string;
  ariaLabel: string;
  /** Only one price row: the trigger picks it at once, without the menu. */
  single: boolean;
  /** The repair the visitor searched for. */
  strong?: boolean;
  onPick: (option: number) => void;
}) {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<PriceOption[] | null>(null);
  const [index, setIndex] = useState<PriceOption[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!open || rows || failed) return;
    let live = true;
    loadPrices(device.id)
      .then((all) => {
        if (!live) return;
        const ordered = orderOptions(all.filter((r) => r.repairId === repairId));
        setRows(ordered.filter((r) => matchesChip(r, chip)));
        // The price step counts options over all rows of the repair.
        setIndex(ordered);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [open, rows, failed, device.id, repairId, chip]);
  // The menu always opens downwards (client request 2026-12-14). It opens in full (client request 2026-12-20): the page scrolls so
  // the whole menu fits above the pinned phone bar and the header; a menu taller than that scrolls inside itself.
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => {
      const el = menu.current;
      if (!el) return;
      const bar = document.querySelector<HTMLElement>(".hide-while-typing.fixed")?.offsetHeight ?? 0;
      const header = 76;
      const rect = el.getBoundingClientRect();
      const room = window.innerHeight - bar - 64;
      const over = rect.bottom - room;
      // Taller than the free screen: bring its top just below the header instead.
      const top = rect.height > room - header ? rect.top - header : over;
      if (top > 0) {
        // Near the page bottom there is too little to scroll: add temporary room so the whole menu can come into view.
        const spare = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
        if (top > spare) {
          const pad = Math.ceil(top - spare) + (parseFloat(document.body.style.paddingBottom) || 0);
          document.body.style.paddingBottom = `${pad}px`;
          document.body.dataset.menuPad = "1";
        }
        window.scrollBy({ top, behavior: "smooth" });
      }
    }, 100);
    return () => clearTimeout(id);
  }, [open, rows]);
  // Remove the extra room again when the menu closes.
  useEffect(() => {
    if (open) return;
    if (document.body.dataset.menuPad) {
      document.body.style.paddingBottom = "";
      delete document.body.dataset.menuPad;
    }
  }, [open]);
  const price = (r: PriceOption) =>
    r.amount !== null ? formatEuro(r.amount, locale) : r.status === "expected" ? t("Binnenkort", "Coming soon") : t("Op aanvraag", "On request");
  const badge = "my-0.5 mr-0.5 inline-flex translate-y-[-1px] items-center rounded-md px-1.5 py-0.5 align-middle text-sm font-semibold text-white";

  return (
    <Popover.Root open={open} onOpenChange={(next) => (single ? onPick(0) : setOpen(next))}>
      <Popover.Trigger
        aria-label={ariaLabel}
        {...(single && { "aria-haspopup": undefined, "aria-expanded": undefined })}
        className={cn(
          "h-6 rounded-md bg-accent/10 px-2.5 text-sm font-semibold text-ink dark:bg-white/10 transition-colors hover:bg-accent hover:text-white focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-accent data-[state=open]:text-white [&:hover>span]:text-white [&[data-state=open]>span]:text-white",
          strong && "bg-accent text-white dark:bg-accent dark:text-white [&>span]:text-white dark:[&>span]:text-white",
        )}
      >
        {label} <span className="font-bold text-accent dark:text-accent-light">
          <RaisedEuro price={formatEuro(chip?.from ?? device.prices[repairId], locale)} />
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={menu}
          side="bottom"
          align="start"
          sideOffset={6}
          // Shift sideways to stay on screen (iPhone Duo); the huge negative bottom stops it flipping upwards.
          collisionPadding={{ left: 12, right: 12, bottom: -9999 }}
          // Keys stay here: the search list around the trigger would otherwise take Enter and the arrows.
          onKeyDown={(e) => e.stopPropagation()}
          className="z-50 max-h-[calc(100dvh-9rem)] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-2xl bg-surface text-left shadow-[var(--shadow-lift)] ring-1 ring-line"
        >
          <p className="border-b border-line px-4 py-2.5 text-sm text-muted">
            {new Set(rows?.map((r) => qualityOption(r).title)).size > 1
              ? t("Kies de onderdeelkwaliteit · prijzen incl. montage en btw", "Choose the part quality · prices incl. fitting and VAT")
              : t("Prijzen incl. montage en btw", "Prices incl. fitting and VAT")}
          </p>
          {!rows && !failed && (
            <div role="status">
              <span className="sr-only">{t("Prijzen laden", "Loading prices")}</span>
              <div aria-hidden className="divide-y divide-line">
                {Array.from({ length: chip?.rows ?? device.options[repairId] ?? 1 }, (_, i) => (
                  <div key={i} className="flex items-start gap-3 px-4 py-3">
                    <div className="flex-1 space-y-1.5">
                      <span className="skeleton h-5 w-2/3" />
                      <span className="skeleton h-3.5 w-1/3" />
                      <span className="skeleton h-3.5 w-full" />
                    </div>
                    <span className="skeleton h-6 w-12" />
                  </div>
                ))}
              </div>
            </div>
          )}
          {failed && (
            <LoadError
              text={t("De prijzen konden niet worden geladen.", "The prices could not be loaded.")}
              onRetry={() => setFailed(false)}
              contact={contact}
            />
          )}
          {rows && (
            <ul className="divide-y divide-line">
              {rows.map((r, i) => {
                const note = priceRowNote(r);
                return (
                  // Badge links can't sit inside a button: the button covers the row, the badges lie above it.
                  <li
                    key={`${r.label}-${i}`}
                    className="relative flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-mist has-[>button:focus-visible]:bg-mist"
                  >
                    <button
                      type="button"
                      aria-label={`${finderTitle(qualityOption(r, isApple(device)).title)}: ${price(r)}`}
                      onClick={() => {
                        setOpen(false);
                        onPick(index.indexOf(r));
                      }}
                      className="absolute inset-0 focus-visible:outline-none"
                    />
                    <span className="flex-1 text-sm text-ink-soft" lang="nl">
                      {heading && (
                        <span className="mb-0.5 block text-base font-semibold uppercase tracking-wide text-ink">
                          {frameHeading(r, device) ? t(frameHeading(r, device)!.nl, frameHeading(r, device)!.en) : heading}
                        </span>
                      )}
                      <QualityText row={r} device={device} small={!!heading}>
                        {r.popular && " "}
                        {r.popular && <span className={cn(badge, "bg-white text-accent ring-2 ring-inset ring-accent")}>{t("Meest gekozen", "Most chosen")}</span>}
                      </QualityText>
                      {note && <span className="mt-0.5 block text-sm font-medium text-accent-strong">{t(note.nl, note.en)}</span>}
                    </span>
                    <span className={r.amount !== null ? "shrink-0 text-base font-bold text-ink tabular-nums" : "shrink-0 text-sm text-muted"}>
                      {r.amount !== null ? <RaisedEuro price={price(r)} /> : price(r)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/**
 * Part options in the finder from best to budget (client request 2026-12-11): original service pack first, then
 * pulled originals, then Premium Soft OLED or the Premium battery; other rows keep their price-list order in between.
 */
function optionRank(r: PriceOption) {
  // Pulled and Premium Soft OLED labels can mention "service pack" too: they never count as the plain original.
  if (/\bpulled\b/i.test(r.label)) return 1;
  if (r.softOled || r.premiumBattery || /soft oled|premium batterij/i.test(r.label)) return 3;
  if (/service ?pack/i.test(r.label) || r.original) return 0;
  return 2;
}
function orderOptions(rows: PriceOption[]) {
  // Camera and "overige" rows cover different parts (lens, back, speaker, ...): keep the price-list order (client request 2026-12-15).
  if (/^(camera-repareren|overige-reparaties)$/.test(rows[0]?.repairId ?? "")) return rows;
  return rows.map((r, i) => ({ r, i })).sort((a, b) => optionRank(a.r) - optionRank(b.r) || a.i - b.i).map(({ r }) => r);
}

type PriceOption = {
  repairId: string;
  label: string;
  amount: number | null;
  status: string;
  popular: boolean;
  original?: boolean;
  softOled?: boolean;
  premiumBattery?: boolean;
  badges?: { waterschade?: string; apple?: boolean; original?: string; originalPulled?: string; softOled?: string; premiumBattery?: string };
};

/** Price rows per device, fetched once from the prerendered /api/prijzen/[device]. */
const priceCache = new Map<string, Promise<PriceOption[]>>();
function loadPrices(deviceId: string): Promise<PriceOption[]> {
  let p = priceCache.get(deviceId);
  if (!p) {
    p = fetch(`/api/prijzen/${encodeURIComponent(deviceId)}`, { signal: AbortSignal.timeout(20_000) }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<PriceOption[]>;
    });
    p.catch(() => priceCache.delete(deviceId));
    priceCache.set(deviceId, p);
  }
  return p;
}

/**
 * The finder's last step (client request 2026-10-19): every part option of the repair can be
 * chosen, a summary shows device, repair, option and price, and that summary is the prefilled
 * WhatsApp message. It is a request: the time is agreed afterwards, nothing is booked here.
 */
function FinderResult({
  device,
  repair,
  contact,
  brandName,
  initialOption,
}: {
  device: FinderDevice;
  repair: FinderRepair;
  contact: FinderContact;
  brandName?: string;
  /** Option picked in the search's quality list (client request 2026-12-09). */
  initialOption?: number;
}) {
  const { locale, t } = useI18n();
  const fromPrice = device.prices[repair.id];
  const [rows, setRows] = useState<PriceOption[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);

  useEffect(() => {
    if (failed) return;
    let live = true;
    loadPrices(device.id)
      .then((all) => {
        if (!live) return;
        const own = orderOptions(all.filter((r) => r.repairId === repair.id));
        setRows(own);
        const popular = own.findIndex((r) => r.popular);
        const picked = initialOption !== undefined && initialOption < own.length ? initialOption : Math.max(popular, 0);
        setChosen(own.length ? picked : null);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [failed, device.id, repair.id, initialOption]);

  const option = rows && chosen !== null ? rows[chosen] : undefined;
  const duration = repairDuration(device, option ?? { repairId: repair.id, label: "" });
  const priceLabel = (r: PriceOption) =>
    r.amount !== null
      ? formatEuro(r.amount, locale)
      : r.status === "expected"
        ? t("Binnenkort", "Coming soon")
        : t("Prijs op aanvraag", "Price on request");
  const name = fullName(device, brandName);
  const frame = frameHeading(option, device);
  const repairName = frame ? t(frame.nl, frame.en) : repair.name;
  const appointmentHref = `/afspraak?toestel=${encodeURIComponent(device.id)}&reparatie=${encodeURIComponent(repair.id)}`;
  const devicePageHref = `/reparaties/${device.brandId}/${device.slug}`;
  const message = t(
    [
      "Hoi Phone Repairs, ik wil graag een afspraak aanvragen.",
      `Toestel: ${name}`,
      `Reparatie: ${repairName}`,
      option && `Onderdeelkwaliteit: ${partQuality(option, isApple(device))}`,
      option && `Prijs: ${priceLabel(option)}`,
      "Wanneer kan ik langskomen?",
    ]
      .filter(Boolean)
      .join("\n"),
    [
      "Hi Phone Repairs, I'd like to request an appointment.",
      `Device: ${name}`,
      `Repair: ${repairName}`,
      option && `Part quality: ${partQualityEn(option, isApple(device))}`,
      option && `Price: ${priceLabel(option)}`,
      "When can I come by?",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  const whatsapp = whatsappLink(contact, message);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="relative flex min-h-64 items-center justify-center tone-light photo-stage overflow-hidden rounded-[var(--radius-card)] px-8 pt-14 pb-8 ring-1 ring-line lg:self-start">
        <div className="relative h-52 w-full">
          <DevicePhoto
            device={device}
            sizes="(min-width: 1024px) 24rem, 80vw"
            className="absolute inset-0"
            artClassName={cn(
              "mx-auto h-full w-auto",
              device.art === "laptop" ? "max-w-72" : device.art.startsWith("tablet") || device.art === "phone-foldable" ? "max-w-44" : "max-w-32",
            )}
          />
        </div>
        {/* White on the white photo panel, also in the dark theme, so the label stays readable (client report 2026-10-30). */}
        <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm text-ink ring-1 ring-line shadow-[var(--shadow-ring)]">
          <ContentIcon name={repair.icon} className="size-4 text-accent-strong" />
          {repair.name}
        </span>
      </div>

      <div className="flex flex-col">
        {rows && rows.length > 1 && (
          <fieldset>
            <legend className="font-medium text-ink">{t("Kies de onderdeelkwaliteit", "Choose the part quality")}</legend>
            <p className="mt-1 text-sm text-muted">{t("Prijzen inclusief montage en btw.", "Prices include fitting and VAT.")}</p>
            <div className="mt-3 grid gap-2">
              {rows.map((r, i) => (
                <label
                  key={`${r.label}-${i}`}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-2xl bg-surface p-4 ring-1 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
                    chosen === i ? "ring-2 ring-accent" : "ring-line hover:ring-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name={`uitvoering-${device.id}-${repair.id}`}
                    checked={chosen === i}
                    onChange={() => setChosen(i)}
                    className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  <span className="flex-1 text-base text-ink-soft" lang="nl">
                    <QualityText row={r} device={device}>
                      {r.popular && " "}
                      {r.popular && (
                        <span className="my-0.5 mr-1 inline-flex translate-y-[-1px] items-center rounded-md bg-white text-accent ring-2 ring-inset ring-accent px-2 py-0.5 align-middle text-sm font-semibold">
                          {t("Meest gekozen", "Most chosen")}
                        </span>
                      )}
                    </QualityText>
                    {(() => {
                      const note = priceRowNote(r);
                      return note && <span className="mt-0.5 block text-sm font-medium text-accent-strong">{t(note.nl, note.en)}</span>;
                    })()}
                  </span>
                  <span className={r.amount !== null ? "shrink-0 text-base font-bold text-ink tabular-nums" : "shrink-0 text-sm text-muted"}>
                    <RaisedEuro price={priceLabel(r)} />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {!rows && !failed && (
          <div className="space-y-2" aria-hidden>
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-16" />
            <div className="skeleton h-16" />
          </div>
        )}
        {failed && (
          <LoadError
            text={t("De onderdeelkwaliteiten konden niet worden geladen.", "The part qualities could not be loaded.")}
            onRetry={() => setFailed(false)}
          />
        )}

        {/* Summary: what goes into the WhatsApp message. */}
        <div className={cn("rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line", rows && rows.length > 1 && "mt-5")}>
          <p className="text-sm font-medium text-muted">{t("Jouw aanvraag", "Your request")}</p>
          <dl className="mt-3 grid gap-x-4 text-base sm:grid-cols-[auto_1fr] sm:gap-y-1.5 max-sm:[&_dd:not(:last-child)]:mb-2 max-sm:[&_dt]:text-sm">
            <dt className="text-muted">{t("Toestel", "Device")}</dt>
            <dd className="text-ink">{name}</dd>
            <dt className="text-muted">{t("Reparatie", "Repair")}</dt>
            <dd className="text-ink">{repairName}</dd>
            {option && (
              <>
                <dt className="text-muted">{t("Onderdeelkwaliteit", "Part quality")}</dt>
                <dd className="text-ink">{t(partQuality(option, isApple(device)), partQualityEn(option, isApple(device)))}</dd>
              </>
            )}
          </dl>
          <div className="mt-4 border-t border-line pt-4">
            {option ? (
              <p className="text-4xl font-semibold tracking-tight text-ink tabular-nums"><RaisedEuro price={priceLabel(option)} /></p>
            ) : fromPrice !== undefined ? (
              <p className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
                {device.multi[repair.id] && <span className="mr-2 text-title font-medium text-muted">{t("vanaf", "from")}</span>}
                <RaisedEuro price={formatEuro(fromPrice, locale)} />
              </p>
            ) : (
              <p className="text-3xl font-semibold tracking-tight text-ink">{t("Prijs op aanvraag", "Price on request")}</p>
            )}
            <p className="mt-1 text-sm text-muted">
              {t("Inclusief montage en btw", "Including fitting and VAT")}
              {duration && checkmarks(` · ${t(duration.summaryNl ?? `klaar binnen ${duration.nl}`, duration.summaryEn ?? `ready within ${duration.en}`)}`)}
            </p>
            {option?.amount === null || (!option && fromPrice === undefined) ? (
              <p className="mt-3 flex gap-2 text-base leading-relaxed text-ink-soft">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                {t(
                  "Voor deze onderdeelkwaliteit geldt geen vaste prijs. De actuele prijs hoor je via WhatsApp, telefonisch of per e-mail.",
                  "There is no fixed price for this option. Ask me for the current price via WhatsApp, phone or e-mail.",
                )}
              </p>
            ) : null}
          </div>
        </div>

        {repair.advice.length > 0 && (
          <div className="mt-4 flex gap-3 rounded-2xl bg-warning-soft p-4 text-sm text-warning ring-1 ring-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <ul className="space-y-1">
              {repair.advice.map((a) => (
                <li key={a}>
                  {/* iPhone-specific swollen-battery text (client request 2026-12-15). */}
                  {device.brandId === "apple" && device.categoryId === "smartphone" && a.startsWith("Bij een opgezwollen batterij")
                    ? "Bij een opgezwollen batterij. Dit is vaak zo als het scherm of de achterkant van je iPhone als vanzelf omhoog komt uit het frame. iPhone niet meer opladen en niet meer gebruiken. Neem direct contact met ons op."
                    : a}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Above the buttons and larger (client request 2026-10-18). */}
        <Link
          href={devicePageHref}
          className="mt-5 inline-flex items-center gap-1 self-start text-base font-medium text-accent-strong underline decoration-accent/40 underline-offset-4 hover:text-accent"
        >
          {t("Bekijk alle reparaties en prijzen voor de", "See all repairs and prices for the")} {device.name}
          <ChevronRight className="size-4" aria-hidden />
        </Link>

        <p className="mt-5 flex gap-2 text-base leading-relaxed text-ink-soft">
          <Timer className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />
          {t(
            // Client's wording (mail 2026-12-11).
            "Samen vinden we een moment dat bij jou past. Zodra je mijn bevestiging binnen hebt, is je afspraak officieel ingepland. Tot snel.",
            "Together we find a time that suits you. As soon as you have my confirmation, your appointment is officially booked. See you soon.",
          )}
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {whatsapp ? (
            // Two lines on narrow phones: on one line it is wider than the panel, which cuts it off.
            <Button asChild size="lg" className="max-sm:px-4 max-[26rem]:h-15 max-[26rem]:text-center max-[26rem]:leading-snug">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden />
                <span>
                  {t("Afspraak aanvragen", "Request")} {locale === "nl" && <br className="min-[26rem]:hidden" />}
                  via WhatsApp
                </span>
              </a>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href={appointmentHref}>
                {t("Afspraak aanvragen", "Request an appointment")}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
          <Button asChild size="lg" variant="secondary">
            <a href={contact.phoneHref}>
              <Phone aria-hidden />
              {t("Bel", "Call")} {contact.phoneDisplay}
            </a>
          </Button>
        </div>
        <p className="mt-3 text-sm text-muted">
          {t("Liever mailen?", "Prefer e-mail?")}{" "}
          <a href={`mailto:${contact.email}`} className="font-medium text-accent-strong hover:underline">
            {contact.email}
          </a>
        </p>
      </div>
    </div>
  );
}
