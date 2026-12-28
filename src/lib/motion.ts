export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const easeInOutQuad = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

export const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

/**
 * Share of the remaining distance to cover this frame, so easing toward a target looks the same at
 * any refresh rate. `rate` is the share per frame at 60 frames a second.
 */
export const follow = (rate: number, elapsedMs: number) =>
  1 - Math.pow(1 - rate, elapsedMs / (1000 / 60));
