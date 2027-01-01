"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Apple-like text entrance: the heading and the line below it rise into view one after the other, once.
 * Only text that is still below the screen waits for its turn: what shows at load never moves, and without JS,
 * with reduced motion or on paper everything is simply there (`.text-in` in globals.css).
 */
export function TextIn({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry.isIntersecting) {
          delete el.dataset.wait;
          observer.disconnect();
        } else if (entry.boundingClientRect.top > window.innerHeight) {
          el.dataset.wait = "";
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => {
      delete el.dataset.wait;
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className={cn("text-in", className)}>
      {children}
    </div>
  );
}
