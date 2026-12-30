"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { DevicePhoto } from "@/components/devices/device-photo";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";
import type { DeviceModel, PhotoMotion } from "@/types/content";

const SIZES = "(min-width: 1024px) 34rem, (min-width: 640px) 45vw, 90vw";
/** Same condition as the motion in globals.css: no phones, also not lying on their side. */
const MOVES = "(prefers-reduced-motion: no-preference) and (min-width: 37.5rem) and (min-height: 30rem)";

/** Also when the iPhone Duo is opened or a tablet is turned while the page is open. */
const subscribe = (changed: () => void) => {
  const query = matchMedia(MOVES);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

const pct = (n: number) => `${Math.round(n * 1e4) / 100}%`;
type Layer = { name: string; style: CSSProperties & Record<`--${string}`, string> };

/** The parts of the photo that move apart from each other; together, at rest, they are the photo. */
function layers(m: PhotoMotion, tablet: boolean): Layer[] {
  const [l, t, r, b] = m.box;
  if (m.kind === "pair") {
    const right = m.front === "right";
    // Rounded like the device, so its corners don't carry a piece of the one behind it.
    const rx = (tablet ? 0.07 : 0.15) * (right ? r - m.seam : m.seam - l);
    const shown = right ? m.seam - l : r - m.seam;
    const dx = (right ? 1 : -1) * (shown / 2);
    return [
      { name: "slide", style: { clipPath: right ? `inset(0 ${pct(1 - m.seam - rx)} 0 0)` : `inset(0 0 0 ${pct(m.seam - rx)})`, "--dx": pct(dx) } },
      {
        name: "slide",
        style: {
          clipPath: `inset(${pct(t)} ${pct(right ? 1 - r : 1 - m.seam)} ${pct(1 - b)} ${pct(right ? m.seam : l)} round ${pct(rx)} / ${pct(rx * m.ratio)})`,
          "--dx": pct(-dx),
        },
      },
    ];
  }
  if (m.kind === "laptop")
    return [
      { name: "lid", style: { clipPath: `inset(0 0 ${pct(1 - m.hinge)} 0)`, transformOrigin: `50% ${pct(m.hinge)}` } },
      { name: "base", style: { clipPath: `inset(${pct(m.hinge)} 0 0 0)` } },
    ];
  if (m.kind === "switch") {
    const [a, z] = m.rails;
    return [
      { name: "console", style: { clipPath: `inset(0 ${pct(1 - z)} 0 ${pct(a)})` } },
      { name: "joycon-left", style: { clipPath: `inset(0 ${pct(1 - a)} 0 0)` } },
      { name: "joycon-right", style: { clipPath: `inset(0 0 0 ${pct(z)})` } },
    ];
  }
  return [{ name: "whole", style: {} }];
}

/**
 * The device at the top of brand and device pages. On desktop, tablets and the opened iPhone Duo its own photo
 * comes to life once (Martijn, 2026-12-30, after Apple's iPhone 17e page) and then floats calmly above the dark
 * band, without a panel; phones show the photo in its white panel, still.
 * Real photos only: the layers are parts of the one photo and end as that photo.
 */
export function DeviceStage({
  device,
  artClassName,
  lazy,
}: {
  device: DeviceModel;
  artClassName?: string;
  /** Set where phones don't show the stage, so they don't load the photo either. */
  lazy?: boolean;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const moves = useSyncExternalStore(subscribe, () => matchMedia(MOVES).matches, () => false);
  const motion = device.photo ? device.motion : undefined;
  const [l, top, r, b] = motion?.box ?? [0, 0, 1, 1];
  const upright = b - top > (r - l) * (motion?.ratio ?? 1);

  useEffect(() => {
    const el = ref.current;
    if (!el || !moves || el.dataset.motion === "done") return;
    if (!motion) {
      el.dataset.motion = "done";
      return;
    }
    el.dataset.motion = "wait";
    // On a slow connection it starts without waiting any longer, so the photo is never kept back.
    const loaded = Promise.race([Promise.allSettled(Array.from(el.querySelectorAll("img"), (img) => img.decode())), new Promise((r) => setTimeout(r, 2500))]);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        loaded.then(() => (el.dataset.motion = "play"));
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [motion, moves]);

  return (
    <figure className={cn("stage-panel tone-light photo-stage relative flex h-44 flex-col overflow-hidden rounded-[var(--radius-panel)] ring-1 ring-line sm:aspect-[4/3.4] sm:h-auto tablet:aspect-[4/3.4] tablet:h-auto", upright && "tablet:max-lg:aspect-[4/5] tablet:max-lg:max-h-[60svh]")}>
      <div className="min-h-0 flex-1 p-4 sm:p-[8%] tablet:p-0">
        <div
          ref={ref}
          // MacBook photos are square with much air around the MacBook.
          className={cn("device-stage relative flex h-full w-full items-center justify-center", motion?.kind === "laptop" && "tablet:scale-125")}
          onAnimationEnd={(e) => {
            if (e.animationName === "stage-photo" && ref.current) ref.current.dataset.motion = "done";
          }}
        >
          <div className="stage-photo flex h-full w-full items-center justify-center">
            <DevicePhoto device={device} priority={!lazy} sizes={SIZES} artClassName={artClassName} />
          </div>
          {moves && motion && (
            <div className="stage-motion" data-kind={motion.kind} data-slug={device.slug} aria-hidden>
              <div className="stage-group" style={{ "--ratio": motion.ratio, "--hinge": motion.kind === "laptop" ? pct(motion.hinge) : "50%" } as CSSProperties}>
                {layers(motion, device.categoryId === "tablet").map((layer, i) => (
                  <div key={i} className={`stage-layer stage-${layer.name}`} style={layer.style}>
                    <Image src={device.photo!} alt="" fill loading="eager" sizes={SIZES} className="object-contain" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Open Icecat licence: copyright notice on each page with the photo; full text in the footer. */}
      {device.photoCredit === "icecat" && (
        <figcaption className="absolute right-3 bottom-2 text-sm text-muted tablet:static tablet:mt-4 tablet:text-center tablet:text-white/60 dark:text-white/60">
          {t("Productfoto: Icecat", "Product photo: Icecat")}
        </figcaption>
      )}
    </figure>
  );
}
