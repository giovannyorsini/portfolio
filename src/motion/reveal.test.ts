import { afterEach, describe, expect, it, vi } from "vitest";
import { initReveal, revealDelays } from "./reveal";

describe("revealDelays", () => {
  it("staggers siblings by 90 ms up to 360 ms, per parent", () => {
    document.body.innerHTML = `
      <div id="a"><i data-reveal></i><i data-reveal></i><i data-reveal></i><i data-reveal></i><i data-reveal></i><i data-reveal></i></div>
      <div id="b"><i data-reveal></i><i data-reveal></i></div>`;
    const items = Array.from(document.querySelectorAll("[data-reveal]"));
    expect(revealDelays(items)).toEqual([0, 90, 180, 270, 360, 360, 0, 90]);
  });
});

describe("initReveal", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows everything at once under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    document.body.innerHTML = `<div><p data-reveal></p><p data-reveal></p></div>`;
    initReveal();
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    expect(items.every((el) => el.classList.contains("is-in"))).toBe(true);
    expect(items.map((el) => el.style.getPropertyValue("--d"))).toEqual(["0ms", "90ms"]);
  });
});
