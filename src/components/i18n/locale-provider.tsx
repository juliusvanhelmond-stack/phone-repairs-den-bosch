"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { defaultLocale, localizePath, translator, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>(defaultLocale);

const AreaPathsContext = createContext<string[]>([]);
/** Dutch paths of the area pages, which have no English version. */
export const useAreaPaths = () => useContext(AreaPathsContext);

/** Makes the active locale available to Client Components. */
export function LocaleProvider({ locale, areaPaths, children }: { locale: Locale; areaPaths: string[]; children: ReactNode }) {
  return (
    <LocaleContext.Provider value={locale}>
      <AreaPathsContext.Provider value={areaPaths}>{children}</AreaPathsContext.Provider>
    </LocaleContext.Provider>
  );
}

/** Translator and link helper for Client Components. */
export function useI18n() {
  const locale = useContext(LocaleContext);
  return useMemo(
    () => ({ locale, t: translator(locale), href: (nlPath: string) => localizePath(nlPath, locale) }),
    [locale],
  );
}
