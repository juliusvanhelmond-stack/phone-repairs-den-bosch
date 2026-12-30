import { chipRows, devices, devicesForBrand, foldChips, generalWarranty, getBrand, localizeRepair, popularDevices, priceRows, repairs, type FinderChip } from "@/lib/catalog";
import { translator, type Locale } from "@/lib/i18n";
import { qualityText } from "@/lib/quality-text";
import { repairDuration } from "@/lib/repair-duration";
import { formatEuro } from "@/lib/utils";
import type { DeviceModel, FaqItem } from "@/types/content";

/** The repairs in every price summary, in the shop's order; "overige" and water damage are priced elsewhere. */
const MAIN = ["scherm-vervangen", "batterij-vervangen", "oplaadpoort-repareren", "achterkant-vervangen", "toetsenbord-vervangen", "camera-repareren"];
type Spec = Pick<FinderChip, "repairId" | "include" | "exclude">;
/** A lens or camera glass is a cheaper repair than the camera itself, so it never sets the camera price. */
const LENS = "lens|lenzen|cameraglas";
const specFor = (repairId: string): Spec => (repairId === "camera-repareren" ? { repairId, exclude: LENS } : { repairId });
const pricedRows = (deviceId: string, spec: Spec) => chipRows(deviceId, spec).filter((r) => r.amount !== null);
const lowest = (deviceId: string, repairId: string) => {
  const amounts = pricedRows(deviceId, specFor(repairId)).map((r) => r.amount!);
  return amounts.length ? Math.min(...amounts) : undefined;
};
const FOLD_LABELS: Partial<Record<FinderChip["id"], [string, string]>> = {
  buiten: ["Buitenscherm", "Outer screen"],
  binnen: ["Binnenscherm", "Inner screen"],
};

export type PriceLine = {
  repairId: string;
  /** "Scherm vervangen" */
  label: string;
  /** "Scherm" */
  short: string;
  from: number;
  /** "vanaf €145", or "€115" when there is one price only. */
  price: string;
  /** Time of the cheapest variant: the one the price is for. */
  duration: string | null;
  /** Times of all variants. */
  durations: string[];
};

const isFold = (d: DeviceModel) => d.art === "phone-foldable" || d.art === "phone-flip";
/** "€145", without the space Intl puts in Dutch amounts, as the shop writes it. */
export const euro = (amount: number, locale: Locale) => formatEuro(amount, locale).replace(/\s/g, "");
const inSentence = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const joinList = (items: string[], locale: Locale) => new Intl.ListFormat(locale, { type: "conjunction", style: "long" }).format(items);

/** A device's main repairs with their lowest price from its own price list; a foldable has one line per screen. */
export function priceLines(device: DeviceModel, locale: Locale): PriceLine[] {
  const specs: (Spec & { id?: FinderChip["id"] })[] = foldChips(device) ?? MAIN.map(specFor);
  return specs.flatMap((spec) => {
    const rows = pricedRows(device.id, spec);
    const repair = repairs.find((r) => r.id === spec.repairId);
    if (!rows.length || !repair) return [];
    const cheapest = rows.reduce((a, b) => (b.amount! < a.amount! ? b : a));
    const time = (r: (typeof rows)[number]) => repairDuration(device, r)?.[locale] ?? null;
    const fold = spec.id && FOLD_LABELS[spec.id];
    const multi = new Set(rows.map((r) => r.amount)).size > 1 || /vanafprijs/i.test(cheapest.label);
    return [
      {
        repairId: repair.id,
        label: fold ? (locale === "en" ? `${fold[1]} replacement` : `${fold[0]} vervangen`) : localizeRepair(repair, locale).name,
        short: fold ? fold[locale === "en" ? 1 : 0] : localizeRepair(repair, locale).shortName,
        from: cheapest.amount!,
        price: `${multi ? (locale === "en" ? "from " : "vanaf ") : ""}${euro(cheapest.amount!, locale)}`,
        duration: time(cheapest),
        durations: [...new Set(rows.flatMap((r) => time(r) ?? []))],
      },
    ];
  });
}

/**
 * The one price on a model tile: the screen, or the first repair with a price. A foldable with two screens shows
 * "Scherm vanaf" the cheaper one (client request 2026-12-30); its own page and the finder keep both.
 */
export function tilePrice(device: DeviceModel, locale: Locale): { label: string; amount: string } | undefined {
  const lines = priceLines(device, locale).filter((l, i) => i === 0 || l.repairId === "scherm-vervangen");
  if (lines.length > 1) return { label: locale === "en" ? "Screen from" : "Scherm vanaf", amount: euro(Math.min(...lines.map((l) => l.from)), locale) };
  return lines[0] && { label: `${lines[0].short} ${lines[0].price.replace(/€.*$/, "")}`.trim(), amount: lines[0].price.replace(/^[^€]*/, "") };
}

export type PricedModel = { device: DeviceModel; line: PriceLine };

/** Popular models with a price for one repair, iPhone and Samsung first; without any (MacBook), models spread from new to old. */
export function popularPrices(repairId: string, locale: Locale, filter: { brandId?: string; categoryId?: string; android?: boolean } = {}, limit = 10): PricedModel[] {
  const cap: Record<string, number> = filter.brandId || filter.android ? {} : limit > 6 ? { apple: 5, samsung: 3, google: 1, oppo: 1 } : { apple: 3, samsung: 2, google: 1 };
  const rank = ["apple", "samsung", "google", "oppo"];
  const matches = (d: DeviceModel) =>
    (!filter.brandId || d.brandId === filter.brandId) && (!filter.android || d.brandId !== "apple") && (!filter.categoryId || d.categoryId === filter.categoryId) && !isFold(d) && lowest(d.id, repairId) !== undefined;
  const popular = popularDevices.filter(matches);
  const all = devices.filter(matches).sort((a, b) => a.order - b.order);
  const pool = popular.length ? popular : all.filter((_, i) => i % Math.max(1, Math.ceil(all.length / limit)) === 0);
  const taken: Record<string, number> = {};
  return [...pool]
    .sort((a, b) => (rank.indexOf(a.brandId) + 1 || 99) - (rank.indexOf(b.brandId) + 1 || 99) || a.order - b.order)
    .filter((d) => (taken[d.brandId] = (taken[d.brandId] ?? 0) + 1) <= (cap[d.brandId] ?? limit))
    .slice(0, limit)
    .flatMap((device) => priceLines(device, locale).filter((l) => l.repairId === repairId).map((line) => ({ device, line })));
}

/** The model named in example sentences: an iPhone most people know, otherwise the first of the list. */
export const exampleModel = (list: DeviceModel[]) => list.find((d) => d.slug === "iphone-15") ?? list[0];

/**
 * Lowest price of a repair over a brand's phones, tablets or laptops ("vanaf" for the brand); foldables left out. None
 * when fewer than half of the models have that price (a keyboard is priced for one MacBook only).
 */
export function brandFromPrice(list: DeviceModel[], repairId: string): number | undefined {
  const models = list.filter((d) => !isFold(d));
  const prices = models.flatMap((d) => lowest(d.id, repairId) ?? []);
  return prices.length && prices.length * 2 >= models.length ? Math.min(...prices) : undefined;
}

/**
 * The introduction of a brand or product line, without prices (Martijn chose this text, 2026-12-30). "While you watch,
 * within 30 minutes" holds for phones only, and "what it costs" only where a model has a price.
 */
export function brandIntro(list: DeviceModel[], name: string, locale: Locale): string {
  const t = translator(locale);
  const phones = list.filter((d) => d.categoryId === "smartphone").length;
  const work = !phones
    ? t("Ik repareer hem op afspraak, en meestal is hij in 2 uur klaar.", "I repair it by appointment, and it is usually done in 2 hours.")
    : phones < list.length
      ? t("Ik repareer hem terwijl je meekijkt, en een telefoon is meestal binnen 30 minuten klaar.", "I repair it while you watch, and a phone is usually done within 30 minutes.")
      : t("Ik repareer hem terwijl je meekijkt, en meestal is hij binnen 30 minuten klaar.", "I repair it while you watch, and it is usually done within 30 minutes.");
  const choose = list.some((d) => tilePrice(d, locale))
    ? t("Kies hieronder je model en zie meteen wat de reparatie kost.", "Choose your model below and see right away what the repair costs.")
    : t("Kies hieronder je model en zie meteen welke reparaties mogelijk zijn.", "Choose your model below and see right away which repairs are possible.");
  return `${t(`Is je ${name} kapot?`, `Is your ${name} broken?`)} ${work} ${choose}`;
}

const item = (id: string, question: string, answer: string[]): FaqItem => ({ id, question, answer, topics: [], repairIds: [], sources: [] });

/**
 * Two or three questions about a brand or product line, answered from the price lists and the shop's fixed facts (repair
 * times, service pack parts, warranty). Used on the iPhone, iPad and MacBook pages and the four most asked phone brands.
 */
export function brandQuestions(list: DeviceModel[], name: string, locale: Locale): FaqItem[] {
  const t = translator(locale);
  const apple = list[0]?.brandId === "apple";
  const phone = list[0]?.categoryId === "smartphone";
  const laptop = list[0]?.categoryId === "laptop";
  const items: FaqItem[] = [];
  const popular = list.filter((d) => d.popular && !isFold(d));
  for (const repairId of laptop ? ["batterij-vervangen", "scherm-vervangen"] : ["scherm-vervangen"]) {
    const from = brandFromPrice(list, repairId);
    const repair = repairs.find((r) => r.id === repairId);
    if (from === undefined || !repair) continue;
    const priced = (popular.length ? popular : list.filter((d) => !isFold(d))).flatMap((device) => priceLines(device, locale).filter((l) => l.repairId === repairId).map((line) => ({ device, line })));
    // Without popular models (iPad, MacBook): the cheapest, the middle and the dearest, not the three newest.
    const byPrice = [...priced].sort((a, b) => a.line.from - b.line.from);
    const shown = popular.length ? priced.slice(0, 3) : [...new Set([byPrice[0], byPrice[byPrice.length >> 1], byPrice[byPrice.length - 1]])];
    const examples = shown.map(({ device, line }) => `${device.name} ${line.price}`);
    const part = localizeRepair(repair, locale).shortName.toLowerCase();
    items.push(
      item(`prijs-${repairId}`, t(`Wat kost een ${name} ${part} vervangen?`, `What does a new ${name} ${part} cost?`), [
        t(
          `Een ${name} ${part} vervangen kost bij Phone Repairs in Den Bosch vanaf ${euro(from, locale)}, inclusief montage en 21% btw. Bijvoorbeeld: ${examples.join(", ")}. Kies je model voor alle prijzen.`,
          `A new ${name} ${part} costs from ${euro(from, locale)} at Phone Repairs in Den Bosch, including fitting and 21% VAT. For example: ${examples.join(", ")}. Choose your model for all prices.`,
        ),
      ]),
    );
  }
  const fold = list.some(isFold);
  const tablets = phone && !apple && devicesForBrand(list[0].brandId, "tablet").length > 0;
  const maker = getBrand(list[0]?.brandId)?.name ?? name;
  items.push(
    item("duur", t(`Hoe lang duurt een ${name} reparatie?`, `How long does ${name} repair take?`), [
      phone
        ? t(
            `De meeste ${name} reparaties duren 30 minuten, terwijl je meekijkt.${fold ? " Het binnenscherm van een foldable duurt 60 minuten." : ""}${tablets ? ` Een ${name} tablet duurt meestal 2 uur.` : ""} Chemisch reinigen na waterschade duurt 1-2 werkdagen (uitgezonderd zon- en feestdagen).`,
            `Most ${name} repairs take 30 minutes while you watch.${fold ? " The inner screen of a foldable takes 60 minutes." : ""}${tablets ? ` A ${name} tablet usually takes 2 hours.` : ""} Chemical cleaning after water damage takes 1-2 working days (excluding Sundays and public holidays).`,
          )
        : laptop
          ? t(
              "Een MacBook reparatie duurt meestal 2 uur. Chemisch reinigen na waterschade duurt 2 tot 4 werkdagen (uitgezonderd zon- en feestdagen). De meeste moederbordreparaties duren 3-5 werkdagen (exclusief weekenden en feestdagen).",
              "A MacBook repair usually takes 2 hours. Chemical cleaning after water damage takes 2 to 4 working days (excluding Sundays and public holidays). Most motherboard repairs take 3-5 working days (excluding weekends and public holidays).",
            )
          : t(
              `Een ${name} reparatie duurt meestal 2 uur. Chemisch reinigen na waterschade duurt 1-2 werkdagen (uitgezonderd zon- en feestdagen).`,
              `A repair of your ${name} usually takes 2 hours. Chemical cleaning after water damage takes 1-2 working days (excluding Sundays and public holidays).`,
            ),
    ]),
  );
  if (apple && phone)
    items.push(
      item("kwaliteit", t("Welke kwaliteit onderdelen kan ik kiezen voor mijn iPhone?", "Which part quality can I choose for my iPhone?"), [
        t(
          "Voor het scherm kies je bij veel modellen uit Origineel Apple service pack, Origineel Apple pulled of Premium Soft OLED. Voor de batterij uit Origineel Apple service pack, Origineel Apple pulled of Premium batterij. De prijs van elke keuze staat bij je model.",
          "For the screen of many models you choose between Original Apple service pack, Original Apple pulled and Premium Soft OLED. For the battery between Original Apple service pack, Original Apple pulled and Premium battery. The price of each option is on your model's page.",
        ),
      ]),
    );
  if (!apple)
    items.push(
      item("onderdelen", t(`Krijgt mijn ${name} originele onderdelen?`, `Does my ${name} get original parts?`), [
        t(
          `Ja, je ${name} wordt gerepareerd met een origineel ${maker} service pack, zoals ${maker} vereist. Dat wordt direct vanuit ${maker} geleverd, nieuw uit de fabrieksverpakking.`,
          `Yes, your ${name} is repaired with an original ${maker} service pack, as ${maker} requires. It is supplied directly by ${maker}, new in the factory packaging.`,
        ),
      ]),
    );
  if (apple && generalWarranty?.verified && generalWarranty.durationMonths)
    items.push({
      ...item("garantie", t(`Krijg ik garantie op mijn ${name} reparatie?`, `Do I get a warranty on my ${name} repair?`), [
        t(
          `Ja, ${generalWarranty.durationMonths} maanden garantie op de werking van het vervangen onderdeel. Voor moederbordreparaties geldt 60 dagen; bij waterschade is er geen garantie.`,
          `Yes, ${generalWarranty.durationMonths} months warranty on the working of the replaced part. Motherboard repairs have 60 days; water damage comes without a warranty.`,
        ),
      ]),
      topics: ["garantie"],
    });
  return items;
}

/** Questions a visitor has about this one model, answered from its own price list; no price, no question. */
export function deviceQuestions(device: DeviceModel, name: string, locale: Locale): FaqItem[] {
  const t = translator(locale);
  const lines = priceLines(device, locale);
  if (!lines.length) return [];
  const items = [
    item("prijs", t(`Wat kost een reparatie van mijn ${name}?`, `What does it cost to repair my ${name}?`), [
      `${joinList(lines.map((l, i) => (i ? `${inSentence(l.short)} ${l.price}` : `${l.label} ${t("kost", "costs")} ${l.price}`)), locale)}. ${t("Alle prijzen zijn inclusief montage en 21% btw.", "All prices include fitting and 21% VAT.")}`,
    ]),
  ];
  // Repairs that take equally long share a sentence.
  const times = new Map<string, string[]>();
  for (const l of lines) {
    if (!l.durations.length) continue;
    const time = `${l.durations.join(t(" of ", " or "))}${l.durations.length > 1 ? t(", afhankelijk van de uitvoering", ", depending on the part") : ""}`;
    times.set(time, [...(times.get(time) ?? []), l.short]);
  }
  if (times.size)
    items.push(
      item("duur", t(`Hoe lang duurt de reparatie van mijn ${name}?`, `How long does it take to repair my ${name}?`), [
        `${[...times].map(([time, parts]) => `${joinList(parts.map((p, i) => (i ? inSentence(p) : p)), locale)}: ${time}${parts.length > 1 ? t(" per reparatie", " per repair") : ""}.`).join(" ")}${
          device.categoryId === "smartphone" ? t(" Je komt op afspraak en kunt gewoon meekijken.", " You come by appointment and are welcome to watch.") : ""
        }`,
      ]),
    );
  // Only iPhones offer the same part in several qualities; other lists name different parts.
  if (device.brandId === "apple" && device.categoryId === "smartphone" && !isFold(device)) {
    const choices = (["scherm-vervangen", "batterij-vervangen"] as const).flatMap((repairId) => {
      const options = new Map<string, number>();
      for (const row of priceRows(device.id, repairId)) if (row.amount !== null) options.set(qualityText(row, true, locale).title.replace(/^(Origin(?:eel|al) Apple)$/, "$1 service pack"), row.amount);
      if (options.size < 2) return [];
      const names = [...options].reverse().map(([q, amount]) => `${q} (${euro(amount, locale)})`);
      const part = repairId === "scherm-vervangen" ? t("het scherm", "the screen") : t("de batterij", "the battery");
      return [`${t("Voor", "For")} ${part}: ${new Intl.ListFormat(locale, { type: "disjunction", style: "long" }).format(names)}.`];
    });
    if (choices.length)
      items.push(item("kwaliteit", t(`Welke kwaliteit onderdelen kan ik kiezen voor mijn ${name}?`, `Which part quality can I choose for my ${name}?`), choices));
  }
  return items;
}
