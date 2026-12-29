import { blogPosts, devicePath, devices, getLandingPage, popularDevices, repairPath, repairs, localizeLanding, localizeRepair } from "@/lib/catalog";
import { translator, type Locale } from "@/lib/i18n";
import { WATER_PAGE } from "@/lib/moved-paths";
import { exampleModel, popularPrices, priceLines } from "@/lib/price-lines";

/** Which repair a post is about, read from its (Dutch) title, so new posts from the CMS get their block by themselves. */
export function blogTopic(title: string): { repairId?: string; brandId?: string; categoryId?: string; deviceId?: string; general?: boolean; android?: boolean } | null {
  const s = title.toLowerCase();
  const line = /macbook/.test(s)
    ? { brandId: "apple", categoryId: "laptop" }
    : /ipad/.test(s)
      ? { brandId: "apple", categoryId: "tablet" }
      : /iphone(?!.*android)|\bios\b|apple|soft oled/.test(s)
        ? { brandId: "apple", categoryId: "smartphone" }
        : /samsung/.test(s)
          ? { brandId: "samsung", categoryId: "smartphone" }
          : { categoryId: "smartphone", ...(/android/.test(s) ? { android: true } : {}) };
  if (/water(dicht|schade)|vocht/.test(s)) return { repairId: "waterschade" };
  const device = devices.filter((d) => s.includes(d.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
  if (device) return { deviceId: device.id };
  if (/batterij/.test(s)) return { repairId: "batterij-vervangen", ...line };
  if (/oplad|oplader|kabel/.test(s)) return { repairId: "oplaadpoort-repareren", ...line };
  if (/screenprotector/.test(s)) return null;
  if (/scherm/.test(s)) return { repairId: "scherm-vervangen", ...line };
  if (/problemen/.test(s) && "brandId" in line) return { ...line, general: true };
  if (/reparatie|repareren/.test(s)) return { repairId: "scherm-vervangen", ...line };
  return null;
}

export type PriceBlock = { title: string; rows: { key: string; name: string; note?: string | null; price: string; href: string }[]; more: { href: string; label: string } };

/** The one price block below a post: the repair it is about, with "vanaf" prices from the price lists. Null when none fits. */
export function blogPriceBlock(title: string, locale: Locale): PriceBlock | null {
  const t = translator(locale);
  const topic = blogTopic(title);
  if (!topic) return null;
  if (topic.repairId === "waterschade") {
    const page = getLandingPage(WATER_PAGE);
    if (!page) return null;
    return {
      title: t("Waterschade? Dit kost de reiniging", "Water damage? This is what cleaning costs"),
      rows: localizeLanding(page, locale)
        .sections.flatMap((s) => s.prices)
        .map((p) => ({ key: p.label, name: p.label, price: p.price, href: WATER_PAGE })),
      more: { href: WATER_PAGE, label: t("Alles over waterschade", "All about water damage") },
    };
  }
  // A post about one model, or about a brand's problems in general: that model's (or its most popular model's) own prices.
  const device = topic.deviceId
    ? devices.find((d) => d.id === topic.deviceId)
    : topic.general
      ? exampleModel(popularDevices.filter((d) => d.brandId === topic.brandId && d.categoryId === topic.categoryId))
      : undefined;
  if (device)
    return {
      title: t(`Reparaties ${device.name}`, `${device.name} repairs`),
      rows: priceLines(device, locale).map((l) => ({ key: l.short, name: l.label, note: l.duration, price: l.price, href: `${devicePath(device)}#prijs-${l.repairId}` })),
      more: { href: devicePath(device), label: t("Alle prijzen", "All prices") },
    };
  const repair = repairs.find((r) => r.id === topic.repairId);
  if (!repair) return null;
  const name = localizeRepair(repair, locale).name;
  return {
    title: t(`${name}: prijs per model`, `${name}: price per model`),
    rows: popularPrices(repair.id, locale, topic, topic.brandId ? 5 : 6).map(({ device: d, line }) => ({
      key: d.id,
      name: d.name,
      note: line.duration,
      price: line.price,
      href: `${devicePath(d)}#prijs-${repair.id}`,
    })),
    more: { href: repairPath(repair.slug), label: t(`Alles over ${name.toLowerCase()}`, `All about ${name.toLowerCase()}`) },
  };
}

/** The newest posts about a repair, at most two, shown on that repair's page. */
export const postsAbout = (repairId: string) => blogPosts.filter((p) => blogTopic(p.title)?.repairId === repairId).slice(0, 2);
