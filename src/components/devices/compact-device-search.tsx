"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ModelSearch, type FinderBrand, type FinderContact } from "@/components/devices/device-finder";
import { useI18n } from "@/components/i18n/locale-provider";
import type { FinderDevice } from "@/lib/catalog";

type Index = { brands: FinderBrand[]; devices: FinderDevice[] };

/** Smaller version of the homepage model search for device pages; the index loads on first focus so pages stay light. */
export function CompactDeviceSearch({ contact }: { contact: FinderContact }) {
  const { t, href } = useI18n();
  const router = useRouter();
  const [index, setIndex] = useState<Index>({ brands: [], devices: [] });
  const [requested, setRequested] = useState(false);

  function load() {
    if (requested) return;
    setRequested(true);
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
    <div className="max-w-md" onFocusCapture={load} onPointerEnter={load} onTouchStart={load}>
      <ModelSearch
        compact
        dropdown
        devices={index.devices}
        brands={index.brands}
        onSelect={(id) => go(id)}
        onSelectRepair={(id, repairId) => go(id, repairId)}
        placeholder={t("Ander toestel? Zoek je merk of model", "Other device? Search your brand or model")}
        contact={contact}
      />
    </div>
  );
}
