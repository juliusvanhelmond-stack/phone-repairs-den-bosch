/** The terms and the privacy statement: ordinary pages, in Dutch only (client's choice 2026-12-29). No imports: next.config.ts reads this too. */
export const LEGAL_PATHS = { terms: "/algemene-voorwaarden", privacy: "/privacyverklaring" };
export const isLegalPath = (path: string) => Object.values(LEGAL_PATHS).includes(path);
