import type { FinderBrand } from "@/components/devices/device-finder";
import type { FinderDevice } from "@/lib/catalog";

type Index = { brands: FinderBrand[]; devices: FinderDevice[] };
let pending: Promise<Index> | null = null;

/** One fetch for every search on the page. The data stays out of the HTML, so it passes the bot check of the proxy. */
export const loadFinderIndex = () =>
  (pending ??= fetch("/api/toestellen")
    .then((r) => (r.ok ? (r.json() as Promise<Index>) : Promise.reject(new Error(String(r.status)))))
    .catch((error) => {
      pending = null;
      throw error;
    }));
