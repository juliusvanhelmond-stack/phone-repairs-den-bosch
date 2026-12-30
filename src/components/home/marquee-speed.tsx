"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";

const PX_PER_SECOND = 60;
const tracks = () => document.querySelectorAll<HTMLElement>(".marquee-track");

/**
 * Gives every logo band the same speed in px/s (the bands differ in length): duration = one copy's width / speed.
 * Renders the pause button for all bands (hover and focus already pause them, but a phone has neither).
 */
export function MarqueeSpeed() {
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      for (const e of entries)
        (e.target as HTMLElement).style.animationDuration =
          `${e.target.scrollWidth / 2 / PX_PER_SECOND}s`;
    });
    tracks().forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    tracks().forEach((el) => (el.style.animationPlayState = paused ? "paused" : ""));
  }, [paused]);
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-label={paused ? t("Bewegende logo's afspelen", "Play the moving logos") : t("Bewegende logo's pauzeren", "Pause the moving logos")}
      className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-ink motion-reduce:hidden"
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
