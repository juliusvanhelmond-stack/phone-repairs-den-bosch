/**
 * Soft, blurred colour fields behind a section, on the homepage only (2026-12-30). Pure CSS gradients (no filters
 * or images), decorative only. Parent needs `relative isolate overflow-hidden`.
 */
const variants = {
  hero: [
    "radial-gradient(42rem 30rem at 85% 8%, rgb(16 111 49 / 0.13), transparent 70%)",
    "radial-gradient(34rem 26rem at 8% 92%, rgb(110 168 120 / 0.12), transparent 70%)",
    "radial-gradient(28rem 22rem at 45% 40%, rgb(81 81 81 / 0.05), transparent 70%)",
  ],
  center: [
    "radial-gradient(46rem 30rem at 50% 0%, rgb(16 111 49 / 0.1), transparent 70%)",
    "radial-gradient(30rem 20rem at 85% 90%, rgb(110 168 120 / 0.08), transparent 70%)",
  ],
} as const;

export function Aura({ variant }: { variant: keyof typeof variants }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ backgroundImage: variants[variant].join(",") }}
    />
  );
}
