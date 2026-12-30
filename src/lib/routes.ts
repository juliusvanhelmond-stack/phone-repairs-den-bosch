import { APPLE_PAGES } from "./moved-paths";
import { LEGAL_PATHS } from "./legal-paths";
import { ACCESSORIES_PATH, hasAccessories } from "./accessories";

/** Static (non-catalog) routes. Shared by the sitemap, the 404 proxy and the data validator. */
export const staticPaths = [
  "/",
  "/reparaties",
  "/werkwijze",
  "/over-ons",
  "/veelgestelde-vragen",
  "/contact",
  "/afspraak",
  "/werkgebied",
  "/blog-post",
  ...Object.values(LEGAL_PATHS),
  ...Object.values(APPLE_PAGES),
  // Only once the shop has added an article in the CMS (client request 2026-12-02).
  ...(hasAccessories ? [ACCESSORIES_PATH] : []),
];
