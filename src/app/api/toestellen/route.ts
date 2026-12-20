import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { brandLabel, brands, finderIndex } from "@/lib/catalog";

/** Device index for the compact search on device pages, loaded when the visitor focuses it (static, bot-guarded in the proxy). */
export function GET() {
  return Response.json({
    brands: brands.map(({ id, name, categories }) => ({
      id,
      name,
      categories,
      labels: Object.fromEntries(categories.map((c) => [c, brandLabel(id, c)])),
      mark: BRAND_MARKS[id] ?? null,
    })),
    devices: finderIndex(),
  });
}
