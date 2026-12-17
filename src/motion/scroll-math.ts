// Eases 9% of the remaining distance per 60 Hz frame; Lenis damps with exp(-lerp * 60 * dt).
export const LENIS_LERP = -Math.log(1 - 0.09);

export const SCROLLED_AFTER_PX = 8;
export const ANCHOR_GAP_PX = 8;

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function progressScale(y: number, max: number): number {
  return max > 0 ? Math.min(1, y / max) : 0;
}

export function anchorDuration(distance: number): number {
  return clamp(500 + distance * 0.2, 700, 1500);
}

export function expoOut(p: number): number {
  return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
}

export function through(top: number, height: number, vh: number): number {
  return clamp((vh - top) / (vh + height), 0, 1);
}

export function parallaxTransforms(progress: number): { desk: string; phone: string } {
  const p = progress - 0.5;
  const move = (px: number) => `translate3d(0,${(-p * px).toFixed(1)}px,0)`;
  return { desk: move(12), phone: move(28) };
}
