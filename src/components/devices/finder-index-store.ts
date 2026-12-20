import type { FinderBrand } from "@/components/devices/device-finder";
import type { FinderDevice } from "@/lib/catalog";

type Index = { brands: FinderBrand[]; devices: FinderDevice[] };
let shared: Index | null = null;

/** The device finder further down the homepage registers its own data here, so the top search shows exactly the same prices. */
export const shareFinderIndex = (index: Index) => {
  shared = index;
};
export const sharedFinderIndex = () => shared;
