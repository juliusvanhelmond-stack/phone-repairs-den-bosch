/**
 * Pages that took over another page of this site (client's choice 2026-12-29, one page per subject). Dutch path → Dutch
 * path; next.config.ts redirects both languages, the catalog links straight to the new page.
 */
export const APPLE_PAGES: Record<string, string> = {
  smartphone: "/iphone-reparatie-den-bosch",
  tablet: "/ipad-reparatie-den-bosch",
  laptop: "/macbook-reparatie-den-bosch",
};
export const SWITCH_PAGE = "/nintendo-switch-reparatie";
export const WATER_PAGE = "/waterschade-reparatie-phone-repairs";
/** Its text (still edited as a CMS page) shows on the OPPO brand page. */
export const OPPO_TEXT_PAGE = "/oppo-reparatie-den-bosch";

export const MOVED: Record<string, string> = {
  [OPPO_TEXT_PAGE]: "/reparaties/oppo",
  "/oppporeparatiedenbosch": "/reparaties/oppo",
  "/reparaties/nintendo": SWITCH_PAGE,
  "/reparatie/waterschade": WATER_PAGE,
};
