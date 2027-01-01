/**
 * End-to-end smoke test against a running server (dev or `next start`).
 * Checks routes, redirects, device finder flow, keyboard use, mobile navigation,
 * form validation, horizontal overflow, broken images and axe accessibility basics.
 *
 * Usage: BASE_URL=http://localhost:3000 npx tsx scripts/validation/smoke.ts
 */
import AxeBuilder from "@axe-core/playwright";
import { chromium, type BrowserContext, type Page } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
// The bot guard (src/lib/bot-guard.ts) refuses headless and script user agents, so the test visits as a normal Chrome.
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const fetch = (url: string) => globalThis.fetch(url, { headers: { "user-agent": UA } });
const results: { name: string; ok: boolean; detail?: string }[] = [];

/** Only the checks whose name matches, e.g. ONLY="device finder" (to re-run what failed). */
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;

async function check(name: string, fn: () => Promise<void>) {
  if (ONLY && !ONLY.test(name)) return;
  try {
    await fn();
    results.push({ name, ok: true });
  } catch (e) {
    results.push({ name, ok: false, detail: e instanceof Error ? e.message.split("\n")[0] : String(e) });
  }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

const ROUTES = [
  "/",
  "/reparaties",
  "/reparaties/apple",
  "/reparaties/apple/iphone-15-pro",
  "/reparaties/samsung/galaxy-s23",
  "/reparaties/apple/mac-book-air-13-2020-m1-a2337",
  "/reparaties/google/pixel-9",
  "/garantie",
  "/waterschade-reparatie-phone-repairs",
  "/verzekering",
  "/reparatie/scherm-vervangen",
  "/iphone-reparatie-den-bosch",
  "/ipad-reparatie-den-bosch",
  "/macbook-reparatie-den-bosch",
  "/en/iphone-repair-den-bosch",
  "/werkwijze",
  "/over-ons",
  "/veelgestelde-vragen",
  "/contact",
  "/afspraak",
  "/werkgebied",
  "/telefoon-reparatie-rosmalen",
  "/ipad-reparatie-waalwijk",
  "/nintendo-switch-reparatie",
  "/pre-owned-toestellen",
  "/veelgestelde-vragen/reparatie-opsturen",
  "/telefoon-en-tablet-hulp",
  "/gsm-reparatie-cromvoirt",
  "/iphone-reparatie-meierijstad",
  "/telefoon-reparatie-maaspoort",
  "/iphone-reparatie-waalwijk",
  "/telefoon-reparatie-eindhoven",
  "/telefoon-reparatie-lokerenpassage",
  "/blog-post",
  "/blog-post/ios-27-batterijproblemen",
  "/sitemap.xml",
  "/robots.txt",
  // English
  "/en",
  "/en/repairs",
  "/en/repairs/apple/iphone-15-pro",
  "/en/repair/screen-replacement",
  "/en/how-it-works",
  "/en/about",
  "/en/faq",
  "/en/faq/mail-in-repair",
  "/en/contact",
  "/en/appointment",
  "/en/service-area",
  "/en/telefoon-reparatie-rosmalen",
  "/en/blog",
  "/en/blog/ios-27-batterijproblemen",
  "/en/garantie",
];

const REDIRECTS: [string, string][] = [
  ["/over-phone-repairs/", "/over-ons"],
  ["/afspraak-maken/", "/afspraak"],
  // Place pages merged by HV Media (2026-12-03): small places without their own page go to /werkgebied.
  ["/iphone-reparaties-oirschot/", "/telefoon-reparatie-oirschot"],
  // SEO audit HV Media (2026-10-13): old series and utility pages
  ["/pixel-9-serie/", "/reparaties/google"],
  ["/iphone-16-serie/", "/iphone-reparatie-den-bosch"],
  ["/telefoon-reparatie-den-bosch/", "/iphone-reparatie-den-bosch"],
  ["/ipad-air-reparatie/", "/ipad-reparatie-den-bosch"],
  ["/macbook-pro-reparatie/", "/macbook-reparatie-den-bosch"],
  ["/oppo-reparatie-den-bosch/", "/reparaties/oppo"],
  ["/reparaties/nintendo", "/nintendo-switch-reparatie"],
  ["/reparatie/waterschade", "/waterschade-reparatie-phone-repairs"],
  ["/en/repair/water-damage", "/en/waterschade-reparatie-phone-repairs"],
  ["/telefoon-reparatie-eindhoven-2/", "/telefoon-reparatie-eindhoven"],
  // Dutch-only pages (HV Media, 2026-12-03): no English area pages or untranslated posts.
  ["/en/telefoon-reparatie-waalwijk", "/en/service-area"],
  // Model renamed by the shop in the CMS (GT2 Pro → GT 8 Pro).
  ["/reparaties/realme/realme-gt2-pro", "/reparaties/realme/realme-gt-8-pro"],
  ["/en/privacyverklaring", "/privacyverklaring"],
  ["/moederbord-reparatie/", "/moederbord-reparatie-den-bosch"],
  // Old place URL not in the export (renamed page): matched by place
  ["/iphone-reparaties-vught/", "/telefoon-reparatie-vught"],
  // Kept URLs: the WordPress trailing slash goes in one step
  ["/garantie/", "/garantie"],
  ["/samsung-reparatie-den-bosch/samsung-s23/", "/reparaties/samsung/galaxy-s23"],
  // Original device, series and area URLs from the WordPress export
  ["/iphone-reparatie/iphone-15-pro/", "/reparaties/apple/iphone-15-pro"],
  ["/google-pixel-reparatie/google-pixel-9/", "/reparaties/google/pixel-9"],
  ["/huawei-reparatie-den-bosch/", "/reparaties/huawei"],
  ["/iphone-reparaties-rosmalen/", "/telefoon-reparatie-rosmalen"],
  ["/blog-post/wat-te-doen-bij-waterschade/", "/blog-post"],
  ["/iphone-reparatie/iphone-14-pro-max-3/", "/reparaties/apple/iphone-14-pro-max"],
  ["/nintendo-switch-reparatie-den-bosch/", "/nintendo-switch-reparatie"],
  ["/veelgestelde-vragen/phone-repairs-blog/", "/blog-post"],
  // Language routing: no public /nl prefix, Dutch segments in English URLs are translated.
  ["/nl/contact", "/contact"],
  ["/en/reparaties/apple", "/en/repairs/apple"],
  ["/en/reparatie/scherm-vervangen", "/en/repair/screen-replacement"],
];

/** Keeps the WhatsApp prompt from opening by itself, so it cannot cover what a test clicks. */
async function quietPrompt(context: BrowserContext) {
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("pr-whatsapp-prompt", "1");
    } catch {}
  });
}

const WA = "https://wa.me/31738220013";
const waText = (href: string | null) => (href ? decodeURIComponent(new URL(href).searchParams.get("text") ?? "") : "");

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 1, `horizontal overflow of ${overflow}px`);
}

async function main() {
  const browser = await chromium.launch();
  const newContext = browser.newContext.bind(browser);
  browser.newContext = (options) => newContext({ userAgent: UA, ...options });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await quietPrompt(context);
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${m.text()} ${m.location().url}`);
  });
  page.on("pageerror", (e) => consoleErrors.push(e.message));

  for (const route of ROUTES) {
    await check(`GET ${route} → 200`, async () => {
      const res = await page.request.get(BASE + route);
      assert(res.status() === 200, `status ${res.status()}`);
    });
  }

  for (const path of [
    "/reparaties/apple/bestaat-niet",
    "/bestaat-niet",
    "/blog-post/bestaat-niet",
    "/veelgestelde-vragen/bestaat-niet",
    "/en/does-not-exist",
    "/en/repairs/apple/does-not-exist",
    // Addresses with a dot skip the proxy; next.config.ts sends them to the 404 page (audit item 37).
    "/oude-pagina.html",
    "/wp-login.php",
    "/en/test.html",
  ]) {
    await check(`unknown ${path} → 404`, async () => {
      const res = await page.request.get(BASE + path);
      assert(res.status() === 404, `status ${res.status()}`);
    });
  }

  for (const [from, to] of REDIRECTS) {
    await check(`redirect ${from} → ${to}`, async () => {
      // One permanent redirect straight to the target (no extra hop for the trailing slash).
      const first = await page.request.get(BASE + from, { maxRedirects: 0 });
      assert([301, 308].includes(first.status()), `status ${first.status()}`);
      assert(new URL(first.headers().location ?? "", BASE).pathname === to, `location ${first.headers().location}`);
      const res = await page.goto(BASE + from);
      assert(res?.ok(), "final response not ok");
      assert(new URL(page.url()).pathname === to, `ended at ${page.url()}`);
    });
  }

  await check("noindex is set (meta + header)", async () => {
    const res = await page.goto(BASE + "/");
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
    assert(robotsMeta?.includes("noindex"), `meta robots: ${robotsMeta}`);
    assert(res?.headers()["x-robots-tag"]?.includes("noindex"), "missing X-Robots-Tag");
  });

  await check("layout: opening hours, review badges, disclaimer, no model counts", async () => {
    await page.goto(BASE + "/");
    await page.getByText(/altijd op afspraak/).first().waitFor();
    const footer = page.locator("footer");
    // Pages since 2026-12-30; the PDFs keep their old addresses as the download.
    for (const name of ["algemene voorwaarden", "privacyverklaring"]) {
      const href = await footer.getByRole("link", { name }).getAttribute("href");
      const res = await page.request.get(BASE + href);
      const pdf = (await res.text()).match(/href="(\/wp-content[^"]+\.pdf)"/)?.[1];
      assert(res.ok() && pdf, `${name}: ${res.status()}, pdf ${pdf}`);
      const file = await page.request.get(BASE + pdf);
      assert(file.ok() && file.headers()["content-type"]?.includes("pdf"), `${pdf}: ${file.status()}`);
    }
    assert((await footer.getByRole("link", { name: "Toetsenbord vervangen" }).count()) === 0, "keyboard repair still in footer");
    for (const label of ["iPhone", "iPad", "MacBook"]) await footer.getByRole("link", { name: label, exact: true }).waitFor();
    // Nintendo Switch always last (Martijn, 2026-12-30): in the brands and in the "Meer" column.
    for (const name of ["Nintendo", "Nintendo Switch reparatie"]) {
      const last = await footer.getByRole("link", { name, exact: true }).evaluate((a) => !a.closest("li")?.nextElementSibling);
      assert(last, `${name} is not last in its footer list`);
    }
    assert(!/\b\d+\s+modellen\b/.test((await page.locator("main").textContent()) ?? ""), "model counts shown");
    await page.goto(BASE + "/contact");
    await page.locator("#openingstijden").getByText("Zondag", { exact: true }).waitFor();
  });

  await check("mobile: Menu label and pinned WhatsApp/call bar", async () => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    await quietPrompt(ctx);
    const m = await ctx.newPage();
    await m.goto(BASE + "/");
    await m.getByRole("button", { name: /Menu openen/ }).getByText("Menu").waitFor();
    const bar = m.getByRole("navigation", { name: "Snel contact" });
    await m.mouse.wheel(0, 2500);
    await m.waitForTimeout(300);
    assert(await bar.getByRole("link", { name: /WhatsApp/ }).isVisible(), "WhatsApp button not visible after scrolling");
    assert(await bar.getByRole("link", { name: /Bellen/ }).isVisible(), "call button not visible after scrolling");
    await ctx.close();
  });

  await check("device page: verbatim price list from the current site", async () => {
    await page.goto(BASE + "/reparaties/apple/iphone-15-pro");
    // Row texts are the shop's own (CMS): check a screen row, not its exact wording.
    const row = page.getByRole("listitem").filter({ hasText: /Premium Soft OLED|Origineel Apple/ }).first();
    await row.waitFor();
    // The shop edits its prices in the CMS since 2026-10-21: check that an amount is shown, not which one.
    assert(/€\s?\d+/.test((await row.textContent()) ?? ""), `row: ${await row.textContent()}`);
    await page.getByRole("heading", { name: "Batterij vervangen" }).waitFor();
    // No "Accessoires" check: the shop moved accessories to their own page (CMS, 2026-12-04).
    // "Meest gekozen", and the "Origineel" badge linking to the quality's explanation page (client request 2026-12-02)
    await page.goto(BASE + "/reparaties/apple/iphone-14-pro");
    await page.getByText("Meest gekozen").first().waitFor();
    // Apple rows are named as in the search, the name itself being the link (client request 2026-12-25).
    const pulled = page.locator("#prijs-scherm-vervangen li").filter({ hasText: "Origineel Apple pulled" });
    assert((await pulled.getByRole("link").count()) === 1, "one link per quality, no repeated badge");
    assert((await pulled.getByRole("link", { name: "Origineel Apple pulled" }).getAttribute("href")) === "/iphone-origineel-apple-scherm", "quality link");
  });

  await check("canonical + JSON-LD on device page", async () => {
    await page.goto(BASE + "/reparaties/apple/iphone-15-pro");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    assert(canonical?.endsWith("/reparaties/apple/iphone-15-pro"), `canonical ${canonical}`);
    const types = await page.$$eval('script[type="application/ld+json"]', (els) =>
      els.map((e) => JSON.parse(e.textContent ?? "{}")["@type"]).flat(),
    );
    for (const t of ["BreadcrumbList", "FAQPage", "Service", "MobilePhoneStore"]) {
      assert(types.includes(t), `missing ${t} (found ${types.join(", ")})`);
    }
  });

  await check("english: lang, canonical, hreflang and language switch", async () => {
    await page.goto(BASE + "/en/repairs/apple/iphone-15-pro");
    assert((await page.getAttribute("html", "lang")) === "en", "html lang is not en");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    assert(canonical?.endsWith("/en/repairs/apple/iphone-15-pro"), `canonical ${canonical}`);
    const nl = await page.locator('link[rel="alternate"][hreflang="nl"]').getAttribute("href");
    assert(nl?.endsWith("/reparaties/apple/iphone-15-pro"), `hreflang nl ${nl}`);
    await page.getByRole("link", { name: /Nederlands|NL/ }).first().click();
    await page.waitForURL((u) => u.pathname === "/reparaties/apple/iphone-15-pro");
    assert((await page.getAttribute("html", "lang")) === "nl", "switch did not land on Dutch page");
  });

  await check("english: 404 page is translated", async () => {
    // Own page: the expected 404 would otherwise count as a console error.
    const p = await context.newPage();
    const res = await p.goto(BASE + "/en/does-not-exist");
    assert(res?.status() === 404, `status ${res?.status()}`);
    await p.getByRole("heading", { name: "This page does not exist (anymore)." }).waitFor();
    await p.close();
  });

  await check("english: device finder and WhatsApp prefill in English", async () => {
    await page.goto(BASE + "/en?model=apple-iphone-15-pro&reparatie=scherm-vervangen#toestel-zoeken");
    await page.getByRole("heading", { name: "Screen replacement for your iPhone 15 Pro" }).waitFor();
    const href = await page.getByRole("link", { name: "Request via WhatsApp" }).getAttribute("href");
    assert(waText(href).startsWith("Hi Phone Repairs"), `prefill: ${waText(href)}`);
  });

  await check("device finder: full flow by clicking", async () => {
    await page.goto(BASE + "/#toestel-zoeken");
    const finder = page.locator("#toestel-zoeken");
    await finder.getByRole("button", { name: /^Telefoon/ }).click();
    await finder.getByRole("button", { name: /^iPhone/ }).click();
    await finder.getByPlaceholder("Zoek een iPhone model").fill("15 pro max");
    const option = finder.getByRole("option", { name: /iPhone 15 Pro Max/ });
    await option.waitFor();
    assert((await finder.getByRole("option").count()) === 1, "search did not narrow to one model");
    await option.click();
    // A model opens its own page with all prices; the repair and price steps only show on shared links.
    await page.waitForURL(/\/reparaties\/apple\/iphone-15-pro-max$/);
    await page.goto(BASE + "/?model=apple-iphone-15-pro-max&reparatie=batterij-vervangen#toestel-zoeken");
    // Part options from the price list (client request 2026-10-19): choose one, the summary and message follow.
    const options = finder.getByRole("group", { name: "Kies de onderdeelkwaliteit" }).getByRole("radio");
    await options.first().waitFor();
    assert((await options.count()) > 1, "no part options to choose from");
    const last = options.last();
    await last.check();
    const label = (await last.locator("xpath=following-sibling::span[1]/span[1]").textContent())?.trim() ?? "";
    assert(/€\s?\d+|op aanvraag/i.test((await finder.locator("p.text-4xl").textContent()) ?? ""), "no price for the chosen option");
    assert(page.url().includes("model=apple-iphone-15-pro-max"), `url not synced: ${page.url()}`);
    const href = await finder.getByRole("link", { name: /Afspraak aanvragen via WhatsApp/ }).getAttribute("href");
    const text = waText(href);
    assert(href?.startsWith(`${WA}?text=`), `cta ${href}`);
    assert(text.includes("Toestel: iPhone 15 Pro Max") && text.includes("Reparatie: Batterij vervangen"), `message: ${text}`);
    assert(text.includes(`Onderdeelkwaliteit: ${label}`) && text.includes("Prijs: "), `option missing in message: ${text}`);
    // Client wording 2026-12-11: still says the appointment is only booked once we confirm it (rule 8).
    await finder.getByText(/Zodra je mijn bevestiging binnen hebt, is je afspraak officieel ingepland/).waitFor();
  });

  await check("device finder: back navigation and breadcrumbs", async () => {
    const finder = page.locator("#toestel-zoeken");
    await finder.getByRole("button", { name: "Terug", exact: true }).click();
    await finder.getByRole("heading", { name: /Wat is er mis met je iPhone 15 Pro Max/ }).waitFor();
    await finder.getByRole("navigation", { name: "Jouw keuze" }).getByRole("button", { name: "Telefoon" }).click();
    await finder.getByRole("heading", { name: /Welk merk telefoon/ }).waitFor();
  });

  await check("device finder: completed steps are clickable", async () => {
    const finder = page.locator("#toestel-zoeken");
    await finder.getByRole("button", { name: /Terug naar stap 1/ }).click();
    await finder.getByRole("heading", { name: "Wat wil je laten repareren?" }).waitFor();
  });

  await check("device finder: a price list that does not load says so and can be retried", async () => {
    let down = true;
    await page.route("**/api/prijzen/**", (route) => (down ? route.abort() : route.continue()));
    await page.goto(BASE + "/?model=apple-iphone-15-pro-max&reparatie=batterij-vervangen#toestel-zoeken");
    const finder = page.locator("#toestel-zoeken");
    await finder.getByText("De onderdeelkwaliteiten konden niet worden geladen.").waitFor();
    // The browser logs the failure this test causes itself.
    const own = consoleErrors.findIndex((e) => e.includes("/api/prijzen/"));
    if (own >= 0) consoleErrors.splice(own, 1);
    down = false;
    await finder.getByRole("button", { name: "Opnieuw proberen" }).click();
    await finder.getByRole("group", { name: "Kies de onderdeelkwaliteit" }).waitFor();
    await page.unroute("**/api/prijzen/**");
  });

  await check("device finder: the price step fits a 360px phone", async () => {
    // The panel clips its content, so the page-wide overflow check does not see this.
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: 360, height: 800 });
    const out = await page
      .locator("#toestel-zoeken dl")
      .evaluate((dl) => [...dl.closest(".grid.gap-6")!.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > innerWidth - 30).length);
    await page.setViewportSize(size);
    assert(out === 0, `${out} elements stick out of the panel`);
  });

  await check("device finder: deep link restores selection", async () => {
    await page.goto(BASE + "/?model=samsung-galaxy-s23&reparatie=scherm-vervangen#toestel-zoeken");
    await page.locator("#toestel-zoeken").getByRole("heading", { name: /Scherm vervangen voor je (Samsung )?Galaxy S23/ }).waitFor();
  });

  await check("device finder: global search with keyboard + empty state", async () => {
    // Wait until the finder is hydrated: text typed before that is lost (flaky on a busy machine).
    await page.goto(BASE + "/#toestel-zoeken", { waitUntil: "networkidle" });
    const input = page.getByPlaceholder("Zoek je merk, model of modelnummer");
    await input.fill("s23 ultra");
    await page.keyboard.press("Enter");
    await page.waitForURL(/\/reparaties\/samsung\/.*s23-ultra/);
    await page.goto(BASE + "/#toestel-zoeken", { waitUntil: "networkidle" });
    // Terms match from the start of a word: no iPhone 11 or 7 for "iPhone 16" (client report 2026-10-19).
    await page.getByPlaceholder("Zoek je merk, model of modelnummer").fill("iPhone 16");
    await page.getByRole("option", { name: /iPhone 16 Plus/ }).waitFor();
    const names = await page.locator("#toestel-zoeken").getByRole("option").allTextContents();
    assert(names.every((n) => /iPhone\s?16/.test(n)), `unrelated models for "iPhone 16": ${names.join(", ")}`);
    await page.getByPlaceholder("Zoek je merk, model of modelnummer").fill("nokia 3310");
    await page.getByText(/Geen model gevonden/).waitFor();
  });

  await check("model search: the whole result list is in view and the page scrolls on from it", async () => {
    const at = await context.newPage();
    await at.setViewportSize({ width: 1440, height: 760 });
    await at.goto(BASE + "/", { waitUntil: "networkidle" });
    await at.locator(".hero-search input").fill("sw");
    const list = at.locator(".hero-search [cmdk-list]");
    await list.getByRole("option", { name: /Switch 2/ }).waitFor();
    await at.waitForFunction(() => document.querySelector(".hero-search [cmdk-list]")!.getBoundingClientRect().bottom <= innerHeight);
    assert(await list.evaluate((l) => l.scrollHeight <= l.clientHeight + 1), "four results do not fit in the list");
    await list.hover();
    await at.waitForTimeout(600); // the page's own smooth scroll
    const before = await at.evaluate(() => scrollY);
    await at.mouse.wheel(0, 200);
    await at.waitForFunction((y) => scrollY > y, before);
    await at.close();
  });

  await check("homepage: no 3D iPhone section (removed at the client's request, 2026-11-02)", async () => {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    assert((await page.locator('section[aria-labelledby="iphone-explode-title"]').count()) === 0, "3D iPhone section still on the homepage");
  });

  await check("appointment form: validation errors", async () => {
    await page.goto(BASE + "/afspraak");
    await page.getByRole("button", { name: "Afspraak maken", exact: true }).click();
    await page.locator("form").getByRole("alert").waitFor();
    assert((await page.getByText("Vul je naam in.").count()) === 1, "name error missing");
    assert((await page.locator('[aria-invalid="true"]').count()) >= 4, "fields not marked invalid");
  });

  await check("appointment form: prefill + honest demo confirmation", async () => {
    await page.goto(BASE + "/afspraak?toestel=apple-iphone-15-pro&reparatie=scherm-vervangen");
    await page.waitForFunction(() => (document.querySelector("#device") as HTMLSelectElement)?.value === "apple-iphone-15-pro");
    assert((await page.locator("#repair").inputValue()) === "scherm-vervangen", "repair not prefilled");
    await page.fill("#name", "Test Persoon");
    await page.fill("#phone", "0612345678");
    await page.fill("#email", "test@example.com");
    await page.getByRole("button", { name: "Afspraak maken", exact: true }).click();
    await page.getByRole("heading", { name: "Je aanvraag is nog niet verstuurd" }).waitFor();
    const mailto = await page.getByRole("link", { name: /Verstuur via e-mail/ }).getAttribute("href");
    assert(mailto?.startsWith("mailto:info@phonerepairs.nl"), `mailto ${mailto}`);
    const wa = await page.getByRole("link", { name: /Verstuur via WhatsApp/ }).getAttribute("href");
    assert(wa?.startsWith(`${WA}?text=`) && waText(wa).includes("Toestel: iPhone 15 Pro"), `whatsapp ${wa}`);
  });

  await check("send-in form: validation, honest result without mail service, print and fallbacks", async () => {
    await page.goto(BASE + "/veelgestelde-vragen/reparatie-opsturen");
    const form = page.locator("#opstuurformulier");
    await form.getByRole("button", { name: "Formulier versturen" }).click();
    await form.getByRole("alert").waitFor();
    assert((await form.locator('[aria-invalid="true"]').count()) >= 8, "fields not marked invalid");
    await form.getByLabel("Voor- en achternaam *").fill("Test Persoon");
    await form.getByLabel("Straat en huisnummer *").fill("Teststraat 1");
    await form.getByLabel("Postcode *").fill("1234 AB");
    await form.getByLabel("Woonplaats en land *").fill("Utrecht, Nederland");
    await form.getByLabel("Telefoonnummer *").fill("06 12345678");
    await form.getByLabel("E-mailadres *").fill("test@example.com");
    await form.getByLabel("Merk *").fill("Apple");
    await form.getByLabel("Model / type *").fill("iPhone 13");
    await form.getByLabel("Nee", { exact: true }).check();
    await form.getByLabel(/Omschrijf de klacht/).fill("Scherm gebarsten.");
    await form.getByLabel(/Ik geef toestemming/).check();
    await form.getByRole("button", { name: "Formulier versturen" }).click();
    // No mail service in the test environment: the form must never claim it was sent.
    await form.getByRole("heading", { name: "Je formulier is nog niet verstuurd" }).waitFor();
    assert(await form.getByRole("button", { name: "Formulier printen" }).isVisible(), "print button missing");
    const mailto = await form.getByRole("link", { name: /Verstuur via e-mail/ }).getAttribute("href");
    assert(mailto?.startsWith("mailto:info@phonerepairs.nl") && decodeURIComponent(mailto).includes("Model / type: iPhone 13"), `mailto ${mailto}`);
  });

  await check("garantie: exclusions show a cross, not a checkmark", async () => {
    await page.goto(BASE + "/garantie");
    // The old "Wanneer vervalt de garantie?" block was removed at the owner's request (2026-10-16).
    assert((await page.getByRole("heading", { name: "Wanneer vervalt de garantie?" }).count()) === 0, "old block still shown");
    const list = page.getByRole("heading", { name: "Wanneer geldt de garantie niet?" }).locator("xpath=..");
    assert((await list.locator("svg.lucide-x").count()) >= 3, "no crosses");
    assert((await list.getByText(/^✕/).count()) === 0, "raw ✕ still shown");
    // The shop edits this page in the CMS: only the exclusions block is checked.
    assert(await page.getByRole("heading", { name: "Wanneer geldt de garantie niet?" }).isVisible(), "missing exclusions");
  });

  await check("screen comparison: table without prices, reached from iPhones with a choice of screens", async () => {
    await page.goto(`${BASE}/reparaties/apple/iphone-15-pro`);
    await page.getByRole("link", { name: "Welk scherm past bij jou?" }).click();
    const card = page.locator("#schermen-vergelijken");
    await card.waitFor();
    assert((await card.getByRole("columnheader").count()) === 4 && (await card.getByRole("rowheader").count()) === 4, "table incomplete");
    assert(!/€/.test((await card.textContent()) ?? ""), "price in the comparison table");
    assert((await card.getByRole("link").getAttribute("href")) === "/iphone-reparatie-den-bosch", "button target");
  });

  await check("seo: server HTML has correct language links, one H1 and clean titles", async () => {
    // Raw HTML as a crawler sees it (no JavaScript).
    const device = await (await fetch(BASE + "/reparaties/apple/iphone-15-pro")).text();
    assert(device.includes('href="/en/repairs/apple/iphone-15-pro"'), "language switch href wrong in server HTML");
    assert(!device.includes('href="/en/nl/'), "internal /nl path leaked into a link");
    const title = device.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
    assert(!/bel:/i.test(title) && (title.match(/Den Bosch/g) ?? []).length <= 1, `title ${title}`);
    const home = await (await fetch(BASE + "/")).text();
    const h1s = home.match(/<h1[\s>][\s\S]*?<\/h1>/g) ?? [];
    assert(h1s.length === 1 && /Telefoon Reparatie Den Bosch/.test(h1s[0]), `homepage h1: ${h1s.join(" | ")}`);
    // Area pages were rewritten by HV Media (2026-12-03): check the merged page, not its wording.
    const area = await (await fetch(BASE + "/telefoon-reparatie-waalwijk")).text();
    assert(/<h1[\s>][\s\S]*?Waalwijk[\s\S]*?<\/h1>/.test(area), "area page lacks its heading");
    assert(!area.includes('hreflang="en"'), "Dutch-only area page still has an English alternate");
  });

  await check("theme: follows the device, switch toggles and remembers the choice", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    const p = await ctx.newPage();
    await p.goto(BASE + "/");
    const theme = () => p.evaluate(() => document.documentElement.dataset.theme);
    assert((await theme()) === "dark", "does not follow the device setting");
    await p.getByRole("button", { name: "Lichte weergave" }).click();
    assert((await theme()) === "light", "switch did not change the theme");
    await p.reload();
    assert((await theme()) === "light", "choice not remembered");
    await ctx.close();
  });

  await check("mail 6: altijd op afspraak, brand order, no duplicate buttons on mobile", async () => {
    await page.goto(BASE + "/");
    const html = await page.content();
    assert(!/alleen op afspraak/i.test(html), "'alleen op afspraak' still on the homepage");
    assert(/op afspraak/i.test(html), "'op afspraak' missing");
    await page.getByRole("button", { name: /Reparaties/ }).first().click();
    // Every brand is a tile in the list under the heading: its wordmark (named by aria-label) or its name in text.
    const tiles = page.locator("header").getByText("Telefoon", { exact: true }).locator("xpath=../..").getByRole("listitem");
    const names = await tiles.evaluateAll((els) => els.map((el) => (el.querySelector("[role=img]")?.getAttribute("aria-label") ?? el.textContent ?? "").trim()));
    const expected = ["iPhone", "Samsung", "Google", "OPPO", "OnePlus", "Motorola", "Xiaomi", "Redmi", "Poco", "Huawei", "Honor", "Nokia", "Sony", "Realme", "Asus"];
    // The client's order for these brands; brands added or deleted in the CMS later (Vivo) don't break it.
    const known = names.filter((n) => expected.includes(n));
    assert(known.length >= 10 && JSON.stringify(known) === JSON.stringify(expected.filter((n) => names.includes(n))), `menu order ${names.join(", ")}`);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
    const m = await ctx.newPage();
    await m.goto(BASE + "/reparaties/apple/iphone-15-pro");
    // The WhatsApp card (aside) has always kept its own button on phones; it carries the same name since 2026-12-30.
    const inPage = await m.locator("main a:not(aside a)").filter({ hasText: /^\s*(WhatsApp me|Bel 073)/, visible: true }).count();
    assert(inPage === 0, `${inPage} WhatsApp/Bel buttons in the page on mobile`);
    await ctx.close();
  });

  await check("mail 7: wording, warranty text once, partner links", async () => {
    for (const route of ["/", "/reparaties/apple/iphone-15-pro", "/afspraak"]) {
      const html = await (await fetch(BASE + route)).text();
      assert(!/ongeveer 30 minuten/.test(html), `'ongeveer 30 minuten' on ${route}`);
    }
    const warranty = await (await fetch(BASE + "/garantie")).text();
    assert(!/onderdeel\. Bij dergelijke beschadigingen vervalt/.test(warranty), "warranty sentence repeated");
    const home = await (await fetch(BASE + "/")).text();
    assert(home.includes("buyback.nl/?utm_source=phonerepairs&amp;utm_medium=affiliate&amp;utm_campaign=tradein"), "trade-in link missing");
    const recovery = await (await fetch(BASE + "/data-recovery")).text();
    assert(/<iframe[^>]+forms\.zohopublic\.eu[^>]+pc=XZZWU/.test(recovery), "data recovery form missing");
  });

  await check("mail 7: on mobile the WhatsApp panel does not open by itself", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
    const m = await ctx.newPage();
    await m.goto(BASE + "/reparaties");
    await m.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await m.getByRole("navigation", { name: "Snel contact" }).waitFor();
    await m.waitForTimeout(1500);
    assert((await m.getByRole("dialog").count()) === 0 || !(await m.getByRole("dialog").isVisible()), "panel opened on mobile");
    await ctx.close();
  });

  await check("whatsapp: header CTA and contact order on contact page", async () => {
    await page.goto(BASE + "/contact");
    const header = await page.locator("header").getByRole("link", { name: "WhatsApp me" }).getAttribute("href");
    assert(header === WA, `header ${header}`);
    const intro = page.locator("main section").first();
    const links = await intro.getByRole("link").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    const order = ["wa.me", "tel:", "mailto:"].map((k) => links.findIndex((h) => h.includes(k)));
    assert(order.every((i) => i >= 0) && order[0] < order[1] && order[1] < order[2], `order ${links.join(" | ")}`);
  });

  await check("google reviews: links on the homepage, the carousel loads by itself near the block", async () => {
    // Stand-in for the Trustindex loader, which waits for activity and then for visibility before it draws anything.
    await page.route("https://cdn.trustindex.io/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `const box = document.currentScript.parentElement; let active = false, done = false;
          setTimeout(() => ["keydown", "mousemove", "wheel", "touchmove", "touchstart"].forEach((e) => addEventListener(e, () => {
            if (!active) return void (active = true);
            if (!done && ["wheel", "touchmove"].includes(e)) { done = true; box.insertAdjacentHTML("beforeend", "<div class=ti-widget>Review</div>"); }
          })), 700);`,
      }),
    );
    await page.goto(BASE + "/");
    // The "Wat klanten zeggen" banner was dropped (client request 2026-12-08); the location block links to the reviews.
    const links = page.locator('a[href^="https://www.google.com/maps/place/Phone+Repairs/"]');
    assert((await links.count()) > 0, "reviews link");
    // The map and the reviews show by themselves (client request 2026-12-30), not on page load.
    assert((await page.locator('iframe[src*="google.com/maps/embed"][loading=lazy]').count()) === 1, "map without a tap");
    const box = page.locator('[data-reviews-badge="18acda436031150bd03607a064c"]');
    assert((await box.locator("script").count()) === 0, "review carousel loads with the page");
    // Scrolled by script, so without the mouse, touch or wheel events the loader waits for.
    await box.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await box.locator(".ti-widget").waitFor({ timeout: 5000 });
    assert(await page.evaluate(() => "tiSnippet" in window), "Trustindex may add a second rating for Google");
    await page.unroute("https://cdn.trustindex.io/**");
  });

  await check("kiyoh: review links on home and contact, feed key never in the page", async () => {
    for (const route of ["/", "/contact"]) {
      const res = await page.request.get(BASE + route);
      const html = await res.text();
      assert(html.includes("https://www.kiyoh.com/reviews/1047512/phone_repairs"), `no Kiyoh link on ${route}`);
      assert(!/feed\.xml\?hash=/.test(html), `Kiyoh feed URL leaked on ${route}`);
    }
  });

  await check("whatsapp: never opens by itself, panel with the original copy", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(BASE + "/reparaties/apple/iphone-15-pro", { waitUntil: "networkidle" });
    await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const launcher = p.getByRole("button", { name: "WhatsApp met Phone Repairs" });
    await launcher.waitFor();
    await p.waitForTimeout(1500);
    const dialog = p.getByRole("dialog");
    assert(!(await dialog.isVisible()), "panel opened by itself");
    await launcher.click();
    await dialog.waitFor();
    await dialog.getByText(/binnen 10 minuten/).waitFor();
    assert((await dialog.getByRole("link", { name: "STUUR MIJ EEN WHATSAPP" }).getAttribute("href")) === WA, "panel link");
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await ctx.close();
  });

  await check("desktop mega menu opens and links", async () => {
    await page.goto(BASE + "/");
    await page.getByRole("button", { name: "Reparaties" }).click();
    const link = page.getByRole("link", { name: "Batterij vervangen" }).first();
    await link.waitFor();
    await link.click();
    await page.waitForURL(/\/reparatie\/batterij-vervangen/);
  });

  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await quietPrompt(mobile);
  const m = await mobile.newPage();
  await check("mobile navigation opens, expands and navigates", async () => {
    await m.goto(BASE + "/", { waitUntil: "networkidle" }); // menu button works once hydrated
    await m.getByRole("button", { name: "Menu openen" }).click();
    const dialog = m.getByRole("dialog");
    await dialog.getByRole("button", { name: "Reparaties" }).click();
    await dialog.getByRole("link", { name: "Samsung" }).first().click();
    await m.waitForURL(/\/reparaties\/samsung/);
    assert((await m.getByRole("dialog").count()) === 0, "dialog did not close");
  });

  for (const width of [375, 768, 1024, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await quietPrompt(ctx);
    const p = await ctx.newPage();
    for (const route of ["/", "/reparaties/apple/iphone-15-pro", "/reparaties/samsung", "/afspraak", "/contact", "/en"]) {
      await check(`no horizontal overflow @${width}px ${route}`, async () => {
        await p.goto(BASE + route, { waitUntil: "networkidle" });
        await noHorizontalOverflow(p);
      });
    }
    await ctx.close();
  }

  await check("no broken images", async () => {
    const broken: string[] = [];
    for (const route of ["/", "/reparaties/apple/iphone-15-pro", "/over-ons"]) {
      await page.goto(BASE + route, { waitUntil: "networkidle" });
      broken.push(
        ...(await page.$$eval("img", (imgs) =>
          imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
        )),
      );
    }
    assert(broken.length === 0, `broken: ${broken.join(", ")}`);
  });

  for (const route of ["/", "/reparaties/apple/iphone-15-pro", "/afspraak", "/veelgestelde-vragen", "/veelgestelde-vragen/reparatie-opsturen", "/telefoon-en-tablet-hulp", "/en", "/en/appointment"]) {
    await check(`axe: no serious/critical violations on ${route}`, async () => {
      // Measure the final colours, not text halfway through its scroll-in fade.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(BASE + route, { waitUntil: "networkidle" });
      // The Trustindex badge is third-party markup shown inverted (white on dark) with a CSS filter,
      // which axe's contrast check does not take into account.
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).exclude("[data-reviews-badge]").analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      assert(
        serious.length === 0,
        serious.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`).join("; "),
      );
    });
  }

  await check("big headings wait below the screen and come in on scroll", async () => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.waitForSelector(".text-in[data-wait]", { state: "attached" });
    const waiting = page.locator(".text-in[data-wait]");
    const shownAtLoad = await waiting.evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().top < window.innerHeight).length);
    assert(shownAtLoad === 0, `${shownAtLoad} headings hidden inside the first screen`);
    for (let left = await waiting.count(); left > 0; left = await waiting.count()) {
      await waiting.first().evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForFunction((n) => document.querySelectorAll(".text-in[data-wait]").length < n, left, { timeout: 3000 });
    }
    await page.waitForFunction(() => [...document.querySelectorAll(".text-in > *")].every((e) => getComputedStyle(e).opacity === "1"), undefined, { timeout: 3000 });
  });

  await check("no console errors during run", async () => {
    // `next start` answers 404 to a guessed prefetch of English (rewritten) addresses; clicks work and Vercel does not do it.
    const relevant = consoleErrors.filter((e) => !e.includes("Download the React DevTools") && !/ERR_TUNNEL_CONNECTION_FAILED|\/en\/\S+\?_rsc=/.test(e));
    assert(relevant.length === 0, relevant.slice(0, 3).join(" | "));
  });

  await browser.close();

  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.name}${r.detail ? `  — ${r.detail}` : ""}`);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
