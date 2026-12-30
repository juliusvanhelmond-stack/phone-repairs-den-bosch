"use client";

import { useRouter } from "next/navigation";
import { ModelSearch, type FinderContact } from "@/components/devices/device-finder";
import { useFinderIndex } from "@/components/devices/finder-index-store";
import { useI18n } from "@/components/i18n/locale-provider";

/** Smaller version of the homepage model search for device pages; the index loads on first focus so pages stay light. */
export function CompactDeviceSearch({ contact, hero = false }: { contact: FinderContact; hero?: boolean }) {
  const { t, href } = useI18n();
  const router = useRouter();
  const { brands, devices, failed, load, retry } = useFinderIndex();

  const go = (id: string, repairId?: string) => {
    const d = devices.find((x) => x.id === id);
    if (d) router.push(href(`/reparaties/${d.brandId}/${d.slug}${repairId && d.repairs.includes(repairId) ? `#prijs-${repairId}` : ""}`));
  };

  return (
    <div className={hero ? "hero-search mt-6 w-full md:mt-8 md:max-w-xl lg:mt-6 xl:max-w-[42rem]" : "max-w-md"} onFocusCapture={load} onKeyDownCapture={load} onPointerEnter={load} onTouchStart={load}>
      <ModelSearch
        compact={!hero}
        hero={hero ? { title: t("Zoek je toestel", "Find your device"), hint: t("Bijv. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro", "E.g. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro"), button: t("Zoek", "Search") } : undefined}
        dropdown
        devices={devices}
        brands={brands}
        failed={failed}
        onRetry={retry}
        onSelect={(id) => go(id)}
        onSelectRepair={(id, repairId) => go(id, repairId)}
        placeholder={hero ? "" : t("Ander toestel? Zoek je merk of model", "Other device? Search brand or model")}
        contact={contact}
      />
    </div>
  );
}
