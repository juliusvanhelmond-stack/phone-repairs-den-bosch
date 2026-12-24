import { devices, getBrand, getPriceList } from "@/lib/catalog";
import { badgeLinks, priceRowsDisplay } from "@/lib/utils";

/**
 * Price rows of one device, for the device finder's part options (client request 2026-10-19:
 * choose the part quality and see its price). Prerendered per device at build time, so the
 * homepage does not carry the rows of all devices.
 */
export function generateStaticParams() {
  return devices.map((d) => ({ device: d.id }));
}

export type FinderPriceRow = {
  repairId: string;
  label: string;
  amount: number | null;
  status: string;
  popular: boolean;
  /** The row mentions "origineel": shown with an "Origineel" badge. */
  original: boolean;
  /** "Premium Soft OLED" badge (CMS switch, client request 2026-12-04). */
  softOled: boolean;
  /** "Premium batterij" badge (CMS switch). */
  premiumBattery: boolean;
  /** Links of the row's badges, as on the device page (client request 2026-12-15). */
  badges: ReturnType<typeof badgeLinks>;
};

export async function GET(_request: Request, { params }: { params: Promise<{ device: string }> }) {
  const { device } = await params;
  const list = getPriceList(device);
  const model = devices.find((d) => d.id === device);
  if (!list || !model) return Response.json([], { status: 404 });
  const rows: FinderPriceRow[] = priceRowsDisplay(list.rows, getBrand(model.brandId)!).flatMap((r) =>
    r.repairId ? [{ repairId: r.repairId, label: r.label, original: r.original, softOled: !!r.softOled, premiumBattery: !!r.premiumBattery, amount: r.amount, status: r.status, popular: !!r.popular, badges: badgeLinks(r, model) }] : [],
  );
  return Response.json(rows);
}
