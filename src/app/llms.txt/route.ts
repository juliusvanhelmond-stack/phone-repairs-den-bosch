import { brandEntries } from "@/lib/catalog";
import { getGoogleSummary } from "@/lib/google-reviews";
import { getKiyohSummary } from "@/lib/kiyoh";
import { absoluteUrl } from "@/lib/seo";
import { fullAddress, site, whatsappHref } from "@/lib/site";

/**
 * Summary of the shop for AI assistants and agents. Built from the same data as the pages, so opening
 * hours, scores and brands cannot go stale. No prices here: the price list stays per device (bot guard).
 */
export function GET() {
  const link = (label: string, path: string) => `- [${label}](${absoluteUrl(path)})`;
  const hours = site.openingHours.days.map((d) => `${d.en} ${d.closed ? "closed" : `${d.opens}-${d.closes}`}`).join(", ");
  const kiyoh = getKiyohSummary();
  const google = getGoogleSummary();
  const scores = [kiyoh && `Kiyoh ${kiyoh.score}/10 (${kiyoh.count} reviews)`, google && `Google ${google.score}/5 (${google.count} reviews)`]
    .filter(Boolean)
    .join(", ");

  const text = `# ${site.legalName}

> Repair shop in Den Bosch (the Netherlands) for smartphones, tablets, MacBooks and Nintendo consoles. By appointment only, and the customer can watch the repair. Prices include fitting and 21% VAT.

- Address: ${fullAddress}. Free parking in front of the shop.
- Phone / WhatsApp: ${site.phone.display} (${site.phone.e164}); WhatsApp is the fastest way to reach me
- Email: ${site.email}
- Reachable by WhatsApp and phone: 7 days a week, 10:00-20:00
- Shop opening hours (by appointment only; Sunday hours apply on public holidays): ${hours}
${scores ? `- Reviews: ${scores}\n` : ""}- Language: Dutch; English version at ${absoluteUrl("/en")}

## How to find a price

Every device has its own page with the exact price per repair: ${absoluteUrl("/reparaties")}/{brand}/{model}, for example ${absoluteUrl("/reparaties/apple/iphone-13")}. All device pages are listed in ${absoluteUrl("/sitemap.xml")}. Quote prices from the device page only; if a device or repair is not listed, ask the shop.

## How to book

- WhatsApp with the device and repair in the message: ${whatsappHref()}?text=Hi%20Phone%20Repairs%2C%20I%20would%20like%20an%20appointment%20for%20my%20{device}%3A%20{repair}
- Or call ${site.phone.display}. An appointment is only final once the shop confirms it.
${link("Make an appointment", "/afspraak")}

## How long a repair takes

- Phone screen, battery, charging port and camera: usually 30 minutes (inner screen of a foldable: 60 minutes)
- Tablet, MacBook and Nintendo Switch: usually 2 hours
- Water damage: 1-2 working days for phones and tablets, 2 to 4 working days for MacBooks, 1-2 working days for Nintendo Switch (excluding Sundays and public holidays)
- Motherboard diagnosis: 2-3 working days; most motherboard repairs: 3-5 working days (excluding weekends and public holidays)

## Warranty

- 12 months on a new screen and on most repairs, 60 days on motherboard repair, none on water damage
${link("Warranty terms", "/garantie")}

## Brands

${brandEntries().map((b) => link(b.label, b.href)).join("\n")}
${link("Rare and less common brands", "/bijzondere-merken-reparatie")}

## Repairs

${link("Screen replacement", "/reparatie/scherm-vervangen")}
${link("Battery replacement", "/reparatie/batterij-vervangen")}
${link("Charging port repair", "/reparatie/oplaadpoort-repareren")}
${link("Back cover replacement", "/reparatie/achterkant-vervangen")}
${link("Camera repair", "/reparatie/camera-repareren")}
${link("Water damage repair", "/waterschade-reparatie-phone-repairs")}
${link("Motherboard repair", "/moederbord-reparatie-den-bosch")}
${link("Data recovery (no cure, no pay)", "/data-recovery")}
${link("Other repairs", "/reparatie/overige-reparaties")}
${link("Original Apple screen (service pack or pulled)", "/iphone-origineel-apple-scherm")}
${link("Original Apple battery (service pack or pulled)", "/iphone-originele-apple-batterij")}
${link("Premium Soft OLED screen", "/iphone-premium-oled-scherm")}
${link("iPhone parts calibration", "/iphone-onderdelen-kalibreren")}
${link("Original parts", "/originele-onderdelen-phone-repairs")}
${link("Nintendo Switch repair", "/nintendo-switch-reparatie")}

## More

${link("How a repair works", "/werkwijze")}
${link("Send in your device by mail", "/veelgestelde-vragen/reparatie-opsturen")}
${link("Insurance repairs", "/verzekering")}
${link("Service area", "/werkgebied")}
${link("Frequently asked questions", "/veelgestelde-vragen")}
${link("Customer service", "/klantenservice-phone-repairs")}
${link("Contact", "/contact")}
${link("Pre-owned devices", "/pre-owned-toestellen")}
${link("About me", "/over-ons")}
${link("Blog", "/blog-post")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
