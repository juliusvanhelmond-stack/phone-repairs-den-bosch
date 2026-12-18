"use client";

import { useEffect, useRef } from "react";

/** Calm falling ice crystals behind the content of the top bar and the footer. Decorative: no pointer events, hidden from screen readers, off with reduced motion. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    // Shown until 26 Dec 2026 23:59 (Amsterdam time), then it stays off by itself; the component can be deleted afterwards.
    const now = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Amsterdam" });
    if (now > "2026-12-26 23:59:59") return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    const flakes: { x: number; y: number; r: number; v: number; ph: number; a: number; rot: number; spin: number }[] = [];

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.width;
      h = box.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(7, Math.min(30, Math.round((w * h) / 5000)));
      while (flakes.length < n)
        flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 4 + Math.random() * 5, v: 7 + Math.random() * 9, ph: Math.random() * 6.28, a: 0.55 + Math.random() * 0.4, rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.6 });
      flakes.length = n;
    };

    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000 || 0, 0.05);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.ph += dt * 0.8;
        if (f.y > h + 3) {
          f.y = -3;
          f.x = Math.random() * w;
        }
        f.rot += f.spin * dt;
        ctx.globalAlpha = f.a;
        ctx.strokeStyle = "#dff2ff";
        ctx.lineWidth = f.r > 6.5 ? 1.4 : 1.1;
        ctx.lineCap = "round";
        ctx.save();
        ctx.translate(f.x + Math.sin(f.ph) * 6, f.y);
        ctx.rotate(f.rot);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -f.r);
          ctx.moveTo(0, -f.r * 0.55);
          ctx.lineTo(f.r * 0.3, -f.r * 0.8);
          ctx.moveTo(0, -f.r * 0.55);
          ctx.lineTo(-f.r * 0.3, -f.r * 0.8);
        }
        ctx.stroke();
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 size-full" />;
}
