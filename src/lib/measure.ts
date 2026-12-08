import { escapeHtml } from "@/i18n/render";
import { clamp } from "@/motion/scroll-math";

export type Box = { x: number; y: number; w: number; h: number };

export const MZ_TARGETS: [selector: string, name: string, small: boolean][] = [
  [".hero-h1", "h1", true],
  [".hero-ctas .btn", "Button", false],
  [".pg", "Playground", true],
  [".pc", "ProfileCard", false],
  [".clock", "Clock", false],
  [".sec-h", "h2", false],
  [".work-panel", "ProjectCard", true],
  [".work-art .cp", "Preview", false],
  [".work-info .status", "Badge", false],
  [".spec-row", "ToolGroup", true],
  [".step", "Step", true],
  [".about-body", "Prose", false],
  [".portrait", "Portrait", true],
  [".ledger-row", "TimelineItem", true],
  [".interest", "InterestCard", true],
  [".contact-h", "h2", false],
  [".contact-cta", "Button", true],
  [".socials ul", "LinkList", true],
];

export const DRAW_MS = 420;
export const STAGGER_MS = 30;

export function easeOutCubic(p: number): number {
  return 1 - Math.pow(1 - p, 3);
}

export function overlaps(a: Box, list: Box[]): boolean {
  return list.some(
    (b) => a.x < b.x + b.w + 4 && a.x + a.w + 4 > b.x && a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y,
  );
}

export function tickMarks(x: number, y: number): string {
  return `M${x - 3.5} ${y + 3.5}L${x + 3.5} ${y - 3.5}`;
}

export function tag(x: number, y: number, text: string, op: number, list: Box[], vw: number): string | null {
  const w = text.length * 6.35 + 12;
  const h = 16;
  const bx = clamp(x - w / 2, 4, vw - w - 4);
  const box = { x: bx, y: y - h / 2, w, h };
  if (overlaps(box, list)) return null;
  list.push(box);
  return (
    `<g opacity="${op.toFixed(2)}"><rect class="mz-tag" x="${bx.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" ` +
    `width="${w.toFixed(1)}" height="${h}" rx="2.5"/><text x="${(bx + w / 2).toFixed(1)}" y="${(y + 0.5).toFixed(1)}">` +
    `${escapeHtml(text)}</text></g>`
  );
}
