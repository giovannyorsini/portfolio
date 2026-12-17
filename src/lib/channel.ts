import { clamp } from "@/motion/scroll-math";

export const HANGER_OFFSET = 24;
const MIN_HANGER_GAP = 40;
const PROBE_AT = 0.62;
const BOTTOM_SLACK = 4;

export type ChannelGeometry = {
  x0: number;
  startY: number;
  endY: number;
  xEnd: number;
  r: number;
  d: string;
};

export function channelGeometry(input: {
  wrapLeft: number;
  workTop: number;
  cta: { left: number; top: number; height: number };
}): ChannelGeometry {
  const x0 = Math.max(9, Math.round(input.wrapLeft * 0.5));
  const startY = input.workTop + HANGER_OFFSET;
  const endY = input.cta.top + input.cta.height / 2;
  const xEnd = input.cta.left - 14;
  const r = Math.min(28, Math.max(10, (xEnd - x0) / 3));
  const d = `M${x0} ${startY} V${endY - r} Q${x0} ${endY} ${x0 + r} ${endY} H${xEnd}`;
  return { x0, startY, endY, xEnd, r, d };
}

export function hangerYs(sectionTops: number[], g: ChannelGeometry): number[] {
  return sectionTops
    .map((top) => top + HANGER_OFFSET)
    .filter((y) => y >= g.startY + MIN_HANGER_GAP && y <= g.endY - g.r);
}

export function hangerPath(x0: number, y: number): string {
  return (
    `M${x0 - 9} ${y - 5}H${x0 + 9}` +
    `M${x0 - 6} ${y - 5}V${y + 1}Q${x0 - 6} ${y + 5} ${x0 - 2} ${y + 5}` +
    `H${x0 + 2}Q${x0 + 6} ${y + 5} ${x0 + 6} ${y + 1}V${y - 5}`
  );
}

// Probes 62% down the viewport.
export function channelProgress(input: {
  scrollY: number;
  vh: number;
  mainTop: number;
  scrollHeight: number;
  startY: number;
  endY: number;
  reduced: boolean;
}): number {
  const atBottom = input.vh + input.scrollY >= input.scrollHeight - BOTTOM_SLACK;
  if (input.reduced || atBottom) return 1;
  const probe = input.scrollY + input.vh * PROBE_AT - input.mainTop;
  return clamp((probe - input.startY) / Math.max(1, input.endY - input.startY), 0, 1);
}
