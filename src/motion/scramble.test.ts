import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHTML } from "@/i18n/render";
import { on } from "./bus";
import { isScrambling, scramble, scrambleDuration, scrambleTo } from "./scramble";

let now = 0;
let queue: FrameRequestCallback[] = [];

function advance(ms: number, step = 16): void {
  for (let t = 0; t < ms; t += step) {
    now += step;
    const due = queue;
    queue = [];
    due.forEach((cb) => cb(now));
  }
}

describe("scramble", () => {
  beforeEach(() => {
    now = 0;
    queue = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queue.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => (queue = []));
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("follows the timing formula", () => {
    expect(scrambleDuration(0)).toBe(560);
    expect(scrambleDuration(10)).toBe(630);
    expect(scrambleDuration(40)).toBe(1080);
    expect(scrambleDuration(400)).toBe(1080);
  });

  it("decodes to the final markup, keeping diacritics, then announces the swap", () => {
    const el = document.createElement("h2");
    const value = "Além do *código*\nsegunda linha";
    const swapped = vi.fn();
    const off = on("swapped", swapped);

    scramble(el, value);
    advance(32);
    expect(el.querySelector(".sr-only")?.textContent).toBe("Além do código segunda linha");
    expect(el.querySelector(".sx")?.getAttribute("aria-hidden")).toBe("true");
    expect(isScrambling(el)).toBe(true);

    advance(scrambleDuration(23) + 64);
    off();
    expect(el.innerHTML).toBe(renderHTML(value));
    expect(isScrambling(el)).toBe(false);
    expect(el.style.minHeight).toBe("");
    expect(swapped).toHaveBeenCalledWith(el);
  });

  it("waits for its stagger delay before revealing anything", () => {
    const el = document.createElement("p");
    scramble(el, "Contato", 200);
    advance(260);
    expect(el.querySelector(".sx")?.textContent).not.toBe("Contato");
    advance(scrambleDuration(7) + 32);
    expect(el.textContent).toBe("Contato");
  });

  it("writes instantly under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const el = document.createElement("p");
    scrambleTo(el, "Fale *comigo*");
    expect(el.innerHTML).toBe("Fale <em>comigo</em>");
    expect(queue).toHaveLength(0);
  });
});
