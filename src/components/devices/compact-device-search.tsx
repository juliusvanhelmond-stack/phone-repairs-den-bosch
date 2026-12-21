"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ModelSearch, type FinderBrand, type FinderContact } from "@/components/devices/device-finder";
import { sharedFinderIndex } from "@/components/devices/finder-index-store";
import { useI18n } from "@/components/i18n/locale-provider";
import type { FinderDevice } from "@/lib/catalog";

type Index = { brands: FinderBrand[]; devices: FinderDevice[] };

/** Smaller version of the homepage model search for device pages; the index loads on first focus so pages stay light. */
export function CompactDeviceSearch({ contact, hero = false }: { contact: FinderContact; hero?: boolean }) {
  const { t, href } = useI18n();
  const router = useRouter();
  const [index, setIndex] = useState<Index>({ brands: [], devices: [] });
  const [requested, setRequested] = useState(false);

  function load() {
    if (requested) return;
    setRequested(true);
    const known = sharedFinderIndex();
    if (known) return setIndex(known);
    fetch("/api/toestellen")
      .then((r) => (r.ok ? (r.json() as Promise<Index>) : Promise.reject()))
      .then(setIndex)
      .catch(() => setRequested(false));
  }

  const go = (id: string, repairId?: string) => {
    const d = index.devices.find((x) => x.id === id);
    if (d) router.push(href(`/reparaties/${d.brandId}/${d.slug}${repairId && d.repairs.includes(repairId) ? `#prijs-${repairId}` : ""}`));
  };

  return (
    <div className={hero ? "mt-6 w-full md:mt-8 md:max-w-xl lg:mt-6 xl:max-w-[42rem]" : "max-w-md"} onFocusCapture={load} onKeyDownCapture={load} onPointerEnter={load} onTouchStart={load}>
      <ModelSearch
        compact={!hero}
        hero={hero ? { title: t("Zoek je toestel", "Find your device"), hint: t("Bijv. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro", "E.g. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro"), button: t("Zoek", "Search") } : undefined}
        dropdown
        devices={index.devices}
        brands={index.brands}
        onSelect={(id) => go(id)}
        onSelectRepair={(id, repairId) => go(id, repairId)}
        placeholder={hero ? "" : t("Ander toestel? Zoek je merk of model", "Other device? Search your brand or model")}
        contact={contact}
      />
    </div>
  );
}
