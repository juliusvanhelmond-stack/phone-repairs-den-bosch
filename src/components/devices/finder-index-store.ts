import { useCallback, useState } from "react";
import type { FinderBrand } from "@/components/devices/device-finder";
import type { FinderDevice } from "@/lib/catalog";

type Index = { brands: FinderBrand[]; devices: FinderDevice[] };
let pending: Promise<Index> | null = null;

/** One fetch for every search on the page. The data stays out of the HTML, so it passes the bot check of the proxy. */
const loadFinderIndex = () =>
  (pending ??= fetch("/api/toestellen", { signal: AbortSignal.timeout(20_000) })
    .then((r) => (r.ok ? (r.json() as Promise<Index>) : Promise.reject(new Error(String(r.status)))))
    .catch((error) => {
      pending = null;
      throw error;
    }));

/** The device list, empty until `load` has run; `load` again retries a failed fetch, `retry` also shows the loading state. */
export function useFinderIndex() {
  const [index, setIndex] = useState<Index>({ brands: [], devices: [] });
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    loadFinderIndex().then(
      (loaded) => {
        setIndex(loaded);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, []);
  const retry = () => {
    setFailed(false);
    load();
  };
  return { ...index, failed, load, retry };
}
