import type { Locale } from "@/lib/i18n";

/** Marks our own fetch of the 404 page, which must pass through the proxy untouched. */
export const INTERNAL_404 = "x-pr-not-found";

/** The static 404 page with a real 404 status (a rewrite to a prerendered page would keep its 200). */
export async function notFoundResponse(origin: string, locale: Locale) {
  const page = await fetch(new URL(`/${locale}/niet-gevonden`, origin), { headers: { [INTERNAL_404]: "1" } });
  return new Response(page.body, {
    status: 404,
    headers: { "content-type": page.headers.get("content-type") ?? "text/html; charset=utf-8" },
  });
}
