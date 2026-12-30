"use client";

import { Link } from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Dialog, NavigationMenu, VisuallyHidden } from "radix-ui";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, Menu, MessageCircle, Phone, Search, X, LayoutGrid, ListChecks, MessageCircleQuestion, Users, Wrench, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import type { NavData } from "@/components/layout/nav-data";

import { ContentIcon } from "@/components/repairs/icon";
import { WhatsAppLogo } from "@/components/contact/whatsapp-logo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/locale-provider";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { parsePublicPath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import repairPhoto from "@/assets/photos/martijn-microscope.jpg";

/** Clear pictogram, no border or chip, in front of a mobile menu item (client request 2026-12-18). */
function NavLabel({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="flex items-center gap-3">
      <Icon className="size-[1.375rem] shrink-0 text-accent-strong drop-shadow-[0_2px_6px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] group-active:scale-95" strokeWidth={1.75} aria-hidden />
      {children}
    </span>
  );
}

const NAV_ICONS: Record<string, LucideIcon> = {
  "/werkwijze": ListChecks,
  "/veelgestelde-vragen": MessageCircleQuestion,
  "/over-ons": Users,
  "/contact": Phone,
};

const CALL_BUTTON = "group h-10 font-semibold ring-[1.5px] ring-accent-strong ring-inset hover:ring-accent";
const CALL_ICON = "phone-ring text-accent-strong transition-colors group-hover:text-white";

type Props = { nav: NavData; phone: { display: string; href: string }; whatsapp: string | null; email: string };

export function SiteHeaderClient({ nav, phone, whatsapp, email }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const { t } = useI18n();
  const pathname = parsePublicPath(usePathname()).nlPath;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled
          ? "bg-surface/85 shadow-[0_1px_0_rgb(34_34_34/0.06),0_8px_24px_-16px_rgb(16_111_49/0.14)] backdrop-blur-xl backdrop-saturate-[1.8]"
          : "bg-surface/0",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-3 lg:h-[4.5rem]">
        <Logo />

        <NavigationMenu.Root className="static hidden lg:block [&>div]:!static" aria-label={t("Hoofdmenu", "Main menu")}>
          <NavigationMenu.List className="flex items-center gap-0.5 xl:gap-1">
            <NavigationMenu.Item>
              <NavigationMenu.Trigger
                className={cn(
                  "group flex h-10 items-center gap-1 rounded-full px-2.5 text-sm whitespace-nowrap xl:px-2 xl:text-base text-ink-soft transition-colors hover:bg-accent hover:text-white data-[state=open]:bg-accent data-[state=open]:text-white",
                  pathname.startsWith("/reparatie") && "text-ink",
                )}
              >
                {t("Reparaties", "Repairs")}
                <ChevronDown
                  className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180"
                  aria-hidden
                />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content forceMount className="pointer-events-none absolute inset-x-0 top-full data-[state=closed]:hidden px-4 pt-2 sm:px-6 lg:px-8 data-[motion=from-start]:animate-fade-up data-[motion=from-end]:animate-fade-up">
                <MegaMenu nav={nav} />
              </NavigationMenu.Content>
            </NavigationMenu.Item>
            {nav.main.map((item) =>
              "children" in item ? (
                // A plain CSS dropdown (hover and keyboard focus): Werkwijze itself stays a link to its page.
                <NavigationMenu.Item key={item.href} className="group/sub relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "flex h-10 items-center gap-1 rounded-full px-2.5 text-sm whitespace-nowrap xl:px-2 xl:text-base text-ink-soft transition-colors hover:bg-accent hover:text-white group-hover/sub:bg-accent group-hover/sub:text-white group-focus-within/sub:bg-accent group-focus-within/sub:text-white",
                      pathname === item.href && "text-ink",
                    )}
                  >
                    {t(item.label, item.labelEn)}
                    <ChevronDown className="size-3.5 transition-transform duration-200 group-hover/sub:rotate-180 group-focus-within/sub:rotate-180" aria-hidden />
                  </Link>
                  <div className="invisible absolute top-full left-0 pt-2 opacity-0 transition-opacity duration-150 group-hover/sub:visible group-hover/sub:opacity-100 group-focus-within/sub:visible group-focus-within/sub:opacity-100">
                    <ul className="liquid-glass [--lg-tint:84%] w-64 rounded-2xl p-2">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            // Drop focus so the dropdown closes after navigating.
                            onClick={(e) => e.currentTarget.blur()}
                            className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-base text-ink transition-colors hover:bg-accent hover:text-white focus-visible:bg-accent focus-visible:text-white"
                          >
                            {t(child.label, child.labelEn)}
                            <ArrowRight className="size-4 shrink-0" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </NavigationMenu.Item>
              ) : (
              <Fragment key={item.href}>
              <NavigationMenu.Item>
                <NavigationMenu.Link asChild active={pathname === item.href}>
                  <Link
                    href={item.href}
                    className="flex h-10 items-center rounded-full px-2.5 text-sm whitespace-nowrap xl:px-2 xl:text-base text-ink-soft transition-colors hover:bg-accent hover:text-white data-[active]:text-ink data-[active]:hover:text-white"
                  >
                    {t(item.label, item.labelEn)}
                  </Link>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
              {item.href === "/contact" && nav.more.length > 0 && <MoreDropdown items={nav.more} />}
              </Fragment>
              ),
            )}
          </NavigationMenu.List>
        </NavigationMenu.Root>

        <div className="flex items-center gap-2">
          {/* Both buttons stand out: green, and their icons move briefly after the page loads (client request 2026-12-30). */}
          <Button asChild size="sm" variant="secondary" className={cn(CALL_BUTTON, "hidden px-3 text-base xl:inline-flex")}>
            <a href={phone.href}>
              <Phone className={CALL_ICON} aria-hidden />
              {phone.display}
            </a>
          </Button>
          {/* Tablets (md to lg): the pinned WhatsApp/Bellen bar is mobile-only (client request 2026-12-06); from lg the menu needs the room. */}
          <Button asChild size="sm" variant="secondary" className={cn(CALL_BUTTON, "hidden px-4 md:inline-flex lg:hidden")}>
            <a href={phone.href}>
              <Phone className={CALL_ICON} aria-hidden />
              {t("Bel ons", "Call us")}
            </a>
          </Button>
          {whatsapp ? (
            <Button asChild size="sm" className="hidden h-10 px-[1.125rem] font-semibold sm:inline-flex [&_svg]:size-[1.125rem]">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                {/* Below md the pinned bar moves already. */}
                <WhatsAppLogo className="wa-hop max-md:animate-none!" />
                {t("WhatsApp ons", "WhatsApp us")}
              </a>
            </Button>
          ) : (
            <Button asChild size="sm" className="hidden h-10 px-5 sm:inline-flex">
              <a href={phone.href}>
                <Phone aria-hidden />
                {t("Bel ons", "Call us")}
              </a>
            </Button>
          )}
          <MobileNav nav={nav} phone={phone} whatsapp={whatsapp} email={email} />
        </div>
      </div>
    </header>
  );
}

/** "Overig" (client request 2026-10-31): a CSS dropdown like Werkwijze's, opened by hover or keyboard focus. */
function MoreDropdown({ items }: { items: NavData["more"] }) {
  const { t } = useI18n();
  return (
    <NavigationMenu.Item className="group/more relative">
      <button
        type="button"
        className="flex h-10 items-center gap-1 rounded-full px-2.5 text-sm whitespace-nowrap xl:px-2 xl:text-base text-ink-soft transition-colors group-hover/more:bg-accent group-hover/more:text-white group-focus-within/more:bg-accent group-focus-within/more:text-white"
      >
        {t("Meer", "More")}
        <ChevronDown className="size-3.5 transition-transform duration-200 group-hover/more:rotate-180 group-focus-within/more:rotate-180" aria-hidden />
      </button>
      <div className="invisible absolute top-full right-0 pt-2 opacity-0 transition-opacity duration-150 group-hover/more:visible group-hover/more:opacity-100 group-focus-within/more:visible group-focus-within/more:opacity-100">
        <ul className="liquid-glass [--lg-tint:84%] w-72 rounded-2xl p-2">
          {items.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                // Partner links (Trade-in) open in a new tab.
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                // Drop focus so the dropdown closes after navigating.
                onClick={(e) => e.currentTarget.blur()}
                className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-base text-ink transition-colors hover:bg-accent hover:text-white focus-visible:bg-accent focus-visible:text-white"
              >
                {l.label}
                {l.external ? <ArrowUpRight className="size-4 shrink-0" aria-hidden /> : <ArrowRight className="size-4 shrink-0" aria-hidden />}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </NavigationMenu.Item>
  );
}

function MobileSubLinks({ links, onNavigate }: { links: { label: string; href: string; external?: boolean }[]; onNavigate: () => void }) {
  return links.map((l) => (
    <Link
      key={l.href}
      href={l.href}
      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={onNavigate}
      className="menu-row flex items-center justify-between gap-3 py-1.5 pl-9 text-base text-ink transition-colors hover:text-accent-strong"
    >
      {l.label}
      {l.external ? <ArrowUpRight className="size-4 text-muted" aria-hidden /> : <ArrowRight className="size-4 text-muted" aria-hidden />}
    </Link>
  ));
}

function MegaMenu({ nav }: { nav: NavData }) {
  const { t } = useI18n();
  return (
    <div className="pointer-events-auto mx-auto grid max-w-[76rem] gap-2 overflow-hidden rounded-[var(--radius-card)] bg-surface p-2 shadow-[var(--shadow-lift)] ring-1 ring-line lg:grid-cols-[1.2fr_1fr_0.8fr]">
      <div className="space-y-6 p-6">
        {nav.categories.map((cat) => (
          <div key={cat.id}>
            <p className="mb-2.5 text-sm font-medium tracking-wide text-muted uppercase">{cat.name}</p>
            <ul className="flex flex-wrap gap-1.5">
              {cat.brands.map((b) => (
                <li key={b.href}>
                  <NavigationMenu.Link asChild>
                    <Link
                      href={b.href}
                      className="flex items-center gap-1.5 rounded-full bg-mist px-3.5 py-1.5 text-base whitespace-nowrap text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                    >
                      <MenuBrandMark path={b.mark} />
                        {b.name}
                    </Link>
                  </NavigationMenu.Link>
                </li>
              ))}
              {/* Rare brands without their own page, same chip as on the homepage. */}
              {cat.id === nav.categories[0]?.id && (
                <li>
                  <NavigationMenu.Link asChild>
                    <Link
                      href="/bijzondere-merken-reparatie"
                      className="flex items-center gap-1.5 rounded-full bg-mist px-3.5 py-1.5 text-base whitespace-nowrap text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                    >
                      {t("Overige merken", "Other brands")}
                    </Link>
                  </NavigationMenu.Link>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-line p-4 lg:border-l">
        <p className="mb-2 px-2 pt-2 text-sm font-medium tracking-wide text-muted uppercase">{t("Reparaties", "Repairs")}</p>
        <ul>
          {nav.repairs.map((r) => (
            <li key={r.href}>
              <NavigationMenu.Link asChild>
                <Link
                  href={r.href}
                  className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-accent-soft"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mist text-ink ring-1 ring-line transition-colors group-hover:bg-surface group-hover:text-accent-strong">
                    <ContentIcon name={r.icon} className="size-[1.125rem]" />
                  </span>
                  <span className="text-base text-ink group-hover:text-accent-strong">{r.name}</span>
                </Link>
              </NavigationMenu.Link>
            </li>
          ))}
        </ul>
      </div>
      <NavigationMenu.Link asChild>
        <Link
          href="/#toestel-zoeken"
          className="group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-[calc(var(--radius-card)-0.5rem)] bg-night p-6 text-white"
        >
          {/* The shop's own photo of a motherboard repair (client request 2026-10-27: the card was too empty). */}
          <Image
            src={repairPhoto}
            alt=""
            fill
            sizes="22rem"
            placeholder="blur"
            className="object-cover object-[60%_center] opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-night/20" aria-hidden />
          <Search className="relative mb-auto size-6 text-accent-light" aria-hidden />
          <p className="relative text-title font-semibold tracking-tight">{t("Zoek jouw toestel", "Find your device")}</p>
          <p className="relative mt-1 text-sm text-neutral-300">
            {t("Kies je model en de reparatie die je nodig hebt.", "Choose your model and the repair you need.")}
          </p>
          <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white">
            {t("Bekijk reparatiekosten", "See repair costs")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
      </NavigationMenu.Link>
    </div>
  );
}

function MobileNav({ nav, phone, whatsapp, email }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="secondary" size="sm" className="h-10 gap-2 px-4 lg:hidden" aria-label={t("Menu openen", "Open menu")}>
          <Menu className="size-5" aria-hidden />
          <span aria-hidden>Menu</span>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-night/10 backdrop-blur-[2px] data-[state=open]:animate-[fade-up_0.2s_ease-out]" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[78%] max-w-[19rem] flex-col outline-none data-[state=open]:animate-[slide-in_0.45s_cubic-bezier(0.16,1,0.3,1)]">
          {/* Smoky fade instead of a solid panel (client request 2026-12-18): surface colour fading out to the left, with a faint accent haze top right. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-16 right-0 -z-10 backdrop-blur-2xl backdrop-saturate-[1.8]"
            style={{
              background:
                "radial-gradient(90% 45% at 100% 0%, color-mix(in srgb, var(--color-accent) 22%, transparent), transparent 70%), linear-gradient(to left, var(--color-surface) 0%, color-mix(in srgb, var(--color-surface) 78%, transparent) 62%, color-mix(in srgb, var(--color-surface) 40%, transparent) 88%, transparent 100%)",
              maskImage: "linear-gradient(to left, #000 80%, transparent)",
              WebkitMaskImage: "linear-gradient(to left, #000 80%, transparent)",
            }}
          />
          <VisuallyHidden.Root>
            <Dialog.Title>Menu</Dialog.Title>
            <Dialog.Description>{t("Navigatie van Phone Repairs", "Phone Repairs navigation")}</Dialog.Description>
          </VisuallyHidden.Root>
          <div className="flex h-14 items-center justify-between px-4">
            <Logo onClick={close} />
            {/* The same grey chip as the menu's + buttons (client request 2026-12-17); the button around it keeps a 40px tap target. */}
            <Dialog.Close aria-label={t("Menu sluiten", "Close menu")} className="group -mr-1 grid size-10 shrink-0 place-items-center">
              <span className="grid size-8 place-items-center rounded-full bg-mist text-ink ring-1 ring-line transition-colors group-hover:bg-accent group-hover:text-white group-hover:ring-accent">
                <X className="size-4" aria-hidden />
              </span>
            </Dialog.Close>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label={t("Mobiel menu", "Mobile menu")}>
            <Accordion type="single" collapsible className="menu-list">
              <AccordionItem value="reparaties" className="menu-rule border-b-0">
                <AccordionTrigger className="menu-row py-2.5 text-base"><NavLabel icon={Wrench}>{t("Reparaties", "Repairs")}</NavLabel></AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="space-y-5">
                    {nav.categories.map((cat) => (
                      <div key={cat.id}>
                        <p className="mb-2 text-sm font-medium tracking-wide text-muted uppercase">{cat.name}</p>
                        <div className="grid grid-cols-2 gap-2">
                          {cat.brands.map((b) => (
                            <Link
                              key={b.href}
                              href={b.href}
                              onClick={close}
                              className="flex min-w-0 items-center gap-1.5 rounded-full bg-mist px-3.5 py-2 text-sm text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                            >
                              <MenuBrandMark path={b.mark} />
                                {b.name}
                            </Link>
                          ))}
                          {cat.id === nav.categories[0]?.id && (
                            <Link
                              href="/bijzondere-merken-reparatie"
                              onClick={close}
                              className="flex min-w-0 items-center rounded-full bg-mist px-3.5 py-2 text-sm text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                            >
                              {t("Overige merken", "Other brands")}
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                    <div>
                      <p className="mb-1 text-sm font-medium tracking-wide text-muted uppercase">{t("Soort reparatie", "Type of repair")}</p>
                      {nav.repairs.map((r) => (
                        <Link
                          key={r.href}
                          href={r.href}
                          onClick={close}
                          className="flex items-center gap-3 py-1.5 pl-9 text-base text-ink transition-colors hover:text-accent-strong"
                        >
                          <ContentIcon name={r.icon} className="size-4 text-muted" />
                          {r.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
              {/* Same order and dropdowns as the desktop menu (client request 2026-10-29). */}
              {nav.main.map((item) => (
                <Fragment key={item.href}>
                  {"children" in item ? (
                    <AccordionItem value={item.href} className="menu-rule border-b-0">
                      <AccordionTrigger className="menu-row py-2.5 text-base"><NavLabel icon={NAV_ICONS[item.href] ?? LayoutGrid}>{t(item.label, item.labelEn)}</NavLabel></AccordionTrigger>
                      <AccordionContent className="pb-4">
                        <MobileSubLinks links={item.children.map((c) => ({ label: t(c.label, c.labelEn), href: c.href }))} onNavigate={close} />
                      </AccordionContent>
                    </AccordionItem>
                  ) : (
                    <div className="menu-rule">
                      <Link href={item.href} onClick={close} className="menu-row group block py-2.5 text-base font-medium text-ink transition-colors hover:text-accent-strong">
                        <NavLabel icon={NAV_ICONS[item.href] ?? LayoutGrid}>{t(item.label, item.labelEn)}</NavLabel>
                      </Link>
                    </div>
                  )}
                  {item.href === "/contact" && nav.more.length > 0 && (
                    <AccordionItem value="overig" className="menu-rule border-b-0">
                      <AccordionTrigger className="menu-row py-2.5 text-base"><NavLabel icon={LayoutGrid}>{t("Meer", "More")}</NavLabel></AccordionTrigger>
                      <AccordionContent className="pb-4">
                        <MobileSubLinks links={nav.more} onNavigate={close} />
                      </AccordionContent>
                    </AccordionItem>
                  )}
                </Fragment>
              ))}
            </Accordion>
          </nav>
          <div className="space-y-2 p-3">
            <LanguageSwitch className="mb-2 w-full justify-center" onNavigate={close} />
            {whatsapp && (
              <Button asChild size="lg" className="w-full">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={close}>
                  <MessageCircle aria-hidden />
                  {t("WhatsApp ons", "WhatsApp us")}
                </a>
              </Button>
            )}
            <Button asChild variant={whatsapp ? "secondary" : "primary"} size="lg" className="w-full">
              <a href={phone.href}>
                <Phone aria-hidden />
                {t("Bel", "Call")} {phone.display}
              </a>
            </Button>
            <a href={`mailto:${email}`} className="flex items-center justify-center gap-2 pt-2 text-sm text-muted hover:text-ink">
              <Mail className="size-4" aria-hidden />
              {t("Of mail naar", "Or e-mail")} {email}
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Brand logo in the menu's brand pills (client request 2026-12-02), as on the homepage brand strip. */
function MenuBrandMark({ path }: { path: string | null }) {
  if (!path) return null;
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0 fill-current">
      <path d={path} />
    </svg>
  );
}
