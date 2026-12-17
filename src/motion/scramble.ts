import { escapeHtml, parse, plain, renderHTML, wrapSegment } from "@/i18n/render";
import { emit } from "./bus";
import { isReduced } from "./reduced";

const POOL_UP = "ABCDEFGHKLMNOPRSTUVXYZ#/";
const POOL_LO = "abcdeghknopqrsuvxyz";
const POOL_NUM = "0123456789";
const LEAD_MS = 120;
const TAIL_MS = 40;
const JITTER_MS = 30;
const GLYPH_SWAP_MS = 48;

const RE_UPPER = /\p{Lu}/u;
const RE_LETTER = /\p{L}/u;
const RE_NUMBER = /\p{N}/u;

type Cell = { ch: string; anim: boolean; glyph: string; at: number };

const segmenter =
  typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const running = new WeakMap<Element, number>();

function graphemes(s: string): string[] {
  return segmenter ? Array.from(segmenter.segment(s), (it) => it.segment) : Array.from(s);
}

function pick(pool: string): string {
  return pool.charAt((Math.random() * pool.length) | 0);
}

function glyphFor(ch: string): string {
  if (RE_NUMBER.test(ch)) return pick(POOL_NUM);
  if (RE_UPPER.test(ch)) return pick(POOL_UP);
  return pick(POOL_LO);
}

export function scrambleDuration(animatedGlyphs: number): number {
  return Math.max(560, Math.min(1080, 480 + animatedGlyphs * 15));
}

export function isScrambling(el: Element): boolean {
  return running.has(el);
}

export function setContent(el: Element, value: string): void {
  const id = running.get(el);
  if (id !== undefined) {
    cancelAnimationFrame(id);
    running.delete(el);
    if (el instanceof HTMLElement) el.style.minHeight = "";
  }
  if (el instanceof SVGElement) el.textContent = plain(value);
  else el.innerHTML = renderHTML(value);
}

export function scramble(el: Element, value: string, delay = 0): void {
  const previous = running.get(el);
  if (previous !== undefined) cancelAnimationFrame(previous);

  const isSvg = el instanceof SVGElement;
  const lines = parse(value);
  const cells: Cell[] = lines.flatMap((segs) =>
    segs.flatMap((seg) =>
      graphemes(seg.text).map((ch) => {
        const anim = RE_LETTER.test(ch) || RE_NUMBER.test(ch);
        return { ch, anim, glyph: anim ? glyphFor(ch) : ch, at: 0 };
      }),
    ),
  );
  const animated = cells.filter((c) => c.anim);
  const total = scrambleDuration(animated.length);
  animated.forEach((c, k) => {
    const p = animated.length > 1 ? k / (animated.length - 1) : 1;
    c.at = LEAD_MS + p * (total - LEAD_MS - TAIL_MS) + (Math.random() * JITTER_MS - JITTER_MS / 2);
  });

  let visible: Element = el;
  if (!isSvg && el instanceof HTMLElement) {
    el.innerHTML = renderHTML(value);
    // Lock the final height so glyph jitter can't reflow what follows.
    el.style.minHeight = `${el.offsetHeight}px`;
    el.innerHTML = `<span class="sr-only">${escapeHtml(plain(value))}</span><span class="sx" aria-hidden="true"></span>`;
    visible = el.lastElementChild ?? el;
  }

  const counts = lines.map((segs) => segs.map((seg) => graphemes(seg.text).length));
  let start: number | null = null;
  let lastSwap = 0;

  const frame = (now: number) => {
    if (start === null) start = now + delay;
    const t = now - start;
    const swap = now - lastSwap > GLYPH_SWAP_MS;
    if (swap) lastSwap = now;
    const shown = (c: Cell) => !c.anim || t >= c.at;
    const glyph = (c: Cell) => {
      if (swap) c.glyph = glyphFor(c.ch);
      return c.glyph;
    };

    if (isSvg) {
      visible.textContent = cells.map((c) => (shown(c) ? c.ch : glyph(c))).join("");
    } else {
      let idx = 0;
      const html = lines.map((segs, li) => {
        const lineHtml = segs
          .map((seg, si) => {
            let out = "";
            let run = "";
            for (let j = 0; j < (counts[li]?.[si] ?? 0); j++) {
              const c = cells[idx++];
              if (!c) continue;
              if (shown(c)) {
                if (run) out += `<span class="sx-g">${escapeHtml(run)}</span>`;
                run = "";
                out += escapeHtml(c.ch);
              } else run += glyph(c);
            }
            if (run) out += `<span class="sx-g">${escapeHtml(run)}</span>`;
            return wrapSegment(seg, out);
          })
          .join("");
        return lines.length > 1 ? `<span class="ln">${lineHtml}</span>` : lineHtml;
      });
      visible.innerHTML = html.join(" ");
    }

    if (t >= total) {
      setContent(el, value);
      if (el instanceof HTMLElement) el.style.minHeight = "";
      emit("swapped", el);
      return;
    }
    running.set(el, requestAnimationFrame(frame));
  };
  running.set(el, requestAnimationFrame(frame));
}

export function scrambleTo(el: Element, value: string, delay = 0): void {
  if (isReduced()) setContent(el, value);
  else scramble(el, value, delay);
}
