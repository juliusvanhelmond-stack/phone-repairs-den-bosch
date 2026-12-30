"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

/** Review text clamped to four lines, with "Lees verder" / "Verbergen" only when it is cut off (as Google does). */
export function KiyohReviewText({ text }: { text: string }) {
  const { locale, t } = useI18n();
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const p = ref.current;
    if (!p || open) return;
    // Observed, not measured once: the clamp changes with card width and font loading.
    const observer = new ResizeObserver(() => setCut(p.scrollHeight > p.clientHeight + 1));
    observer.observe(p);
    return () => observer.disconnect();
  }, [open]);

  return (
    <>
      <p ref={ref} className={cn("mt-1 text-base leading-relaxed text-ink-soft", !open && "line-clamp-4")}>
        {text}
      </p>
      {cut && (
        <button
          type="button"
          lang={locale}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="mt-1 cursor-pointer py-1 text-sm font-medium text-accent-strong hover:text-accent"
        >
          {open ? t("Verbergen", "Hide") : t("Lees verder", "Read more")}
        </button>
      )}
    </>
  );
}
