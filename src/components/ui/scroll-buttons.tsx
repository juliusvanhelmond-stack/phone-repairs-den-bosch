"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";

/** Arrow buttons for a sideways-scrolling row (desktop: a mouse has no swipe). `target` is the id of the row. */
export function ScrollButtons({ target }: { target: string }) {
  const { t } = useI18n();
  const [end, setEnd] = useState({ left: true, right: false });
  useEffect(() => {
    const row = document.getElementById(target);
    if (!row) return;
    const update = () => setEnd({ left: row.scrollLeft < 4, right: row.scrollLeft + row.clientWidth > row.scrollWidth - 4 });
    row.addEventListener("scroll", update, { passive: true });
    return () => row.removeEventListener("scroll", update);
  }, [target]);
  const scroll = (direction: 1 | -1) => {
    const row = document.getElementById(target);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    row?.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };
  const button = "grid size-11 place-items-center rounded-full bg-mist text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white aria-disabled:pointer-events-none aria-disabled:opacity-40";
  // aria-disabled keeps the focus on the button at the end of the row.
  return (
    <span className="hidden gap-2 lg:flex">
      <button type="button" className={button} aria-disabled={end.left} aria-label={t("Vorige reviews", "Previous reviews")} onClick={() => scroll(-1)}>
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <button type="button" className={button} aria-disabled={end.right} aria-label={t("Volgende reviews", "Next reviews")} onClick={() => scroll(1)}>
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </span>
  );
}
