import { DeviceTile } from "@/components/devices/device-card";
import { getI18n } from "@/lib/i18n-server";
import { orderSeries } from "@/lib/model-search";
import type { DeviceModel } from "@/types/content";

/** All models of a brand or product line as tiles, every series on its own row (client request 2026-12-30); `BrandModelSearch` filters them on their data attributes. */
export async function ModelTiles({ devices }: { devices: DeviceModel[] }) {
  const { locale } = await getI18n();
  const series = orderSeries([...new Set(devices.map((d) => d.series))]);
  const models = (name: string) => devices.filter((d) => d.series === name);
  return series.map((name) => (
    <div key={name} data-model-group className="mt-7">
      {series.length > 1 && <h3 className="mb-3 text-sm font-medium tracking-wide text-muted uppercase">{name}</h3>}
      {/* Separate tiles, so an incomplete last row simply ends instead of leaving empty cells (client report 2026-10-19). */}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {models(name).map((d) => (
          <li
            key={d.id}
            data-model-search={[d.name, d.series, ...(d.aliases ?? [])].join(" ")}
            data-model-codes={(d.aliases ?? []).join("|")}
            className="overflow-hidden rounded-2xl ring-1 ring-line"
          >
            <DeviceTile device={d} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  ));
}
