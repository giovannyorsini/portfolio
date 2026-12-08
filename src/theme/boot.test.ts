import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOOT_SCRIPT, THEME_KEY, resolveTheme } from "./boot";

describe("resolveTheme", () => {
  it.each([
    ["light", "dark", false, "light"],
    ["dark", "light", true, "dark"],
    [null, "light", false, "light"],
    [null, "dark", true, "dark"],
    [null, null, true, "light"],
    [null, null, false, "dark"],
    ["bogus", "bogus", true, "light"],
  ] as const)("param %s, saved %s, prefers light %s gives %s", (param, saved, light, expected) => {
    expect(resolveTheme(param, saved, light)).toBe(expected);
  });
});

describe("BOOT_SCRIPT", () => {
  beforeEach(() => {
    document.documentElement.className = "no-js";
    document.documentElement.removeAttribute("data-theme");
    localStorage.clear();
  });

  const run = (prefersLight: boolean) => {
    vi.stubGlobal("matchMedia", () => ({ matches: prefersLight }));
    new Function(BOOT_SCRIPT)();
  };

  it("follows the OS preference and swaps no-js for js", () => {
    run(true);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.className).toBe("js");
  });

  it("prefers the saved choice over the OS preference", () => {
    localStorage.setItem(THEME_KEY, "dark");
    run(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
