import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { cn } from "@/lib/utils";

/** A symbol of `BRAND_MARKS` in the text colour around it (a CSS mask, like the wordmarks in brand-logo.tsx). */
export function MarkIcon({ src, className }: { src: string; className?: string }) {
  const mask = `url(${src}) center / contain no-repeat`;
  return <span aria-hidden className={cn("inline-block size-5 shrink-0 bg-current", className)} style={{ WebkitMask: mask, mask }} />;
}

/** Monochrome brand logo or nothing when the brand only has a wordmark. */
export function BrandMark({ brandId, className }: { brandId: string; className?: string }) {
  return BRAND_MARKS[brandId] ? <MarkIcon src={BRAND_MARKS[brandId]} className={className} /> : null;
}
