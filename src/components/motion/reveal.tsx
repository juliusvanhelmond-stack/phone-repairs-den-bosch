import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Fades a photo in as it scrolls into view using CSS scroll-driven animations (photos only since 2026-12-30: text shows at once).
 * Content is always rendered visible first: browsers without support, users
 * with reduced motion and crawlers simply see the final state.
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
