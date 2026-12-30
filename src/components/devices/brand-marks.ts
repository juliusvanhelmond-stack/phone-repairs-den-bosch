/**
 * Brand marks from Simple Icons 16.35.0 (CC0 1.0, https://simpleicons.org), 24×24, as files in public/brand: the homepage
 * repeats them too often to keep them in the HTML (Martijn, 2026-12-30). /brand is cached for a year: a changed mark gets a new file name.
 * Nintendo: the Nintendo Switch mark from Simple Icons 13.0.0 (CC0; removed in later versions), asked for by
 * the client on 2026-10-30. Microsoft (four squares) and Lenovo (rounded square with an L) are drawn by hand: not in Simple Icons.
 * Only brands with a recognisable symbol; wordmark-only logos are in brand-logo.tsx.
 * Logos are trademarks of their owners and only identify the brands repaired (nominative use).
 */
export const BRAND_MARKS: Record<string, string> = {
  apple: "/brand/apple-mark.svg",
  google: "/brand/google-mark.svg",
  oneplus: "/brand/oneplus-mark.svg",
  huawei: "/brand/huawei-mark.svg",
  xiaomi: "/brand/xiaomi-mark.svg",
  redmi: "/brand/xiaomi-mark.svg",
  motorola: "/brand/motorola-mark.svg",
  microsoft: "/brand/microsoft-mark.svg",
  lenovo: "/brand/lenovo-mark.svg",
  nintendo: "/brand/nintendo-mark.svg",
};
