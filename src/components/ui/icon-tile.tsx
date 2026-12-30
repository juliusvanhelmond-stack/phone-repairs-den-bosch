import Image, { type StaticImageData } from "next/image";

/**
 * Illustration beside a page title (artwork sent by Martijn, black lines on white or transparent).
 * In the dark theme the drawing is inverted on a black tile (hue turned back, so the green stays green).
 */
export function IconTile({ src }: { src: StaticImageData }) {
  return (
    <div className="mx-auto grid size-40 place-items-center rounded-[var(--radius-panel)] bg-white p-4 shadow-[var(--shadow-lift)] sm:size-48 lg:size-56 dark:bg-black dark:ring-1 dark:ring-white/10">
      <Image src={src} alt="" sizes="(min-width: 1024px) 14rem, 12rem" className="h-full w-full object-contain dark:hue-rotate-180 dark:invert" />
    </div>
  );
}
