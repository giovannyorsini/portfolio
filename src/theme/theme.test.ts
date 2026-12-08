import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { on } from "@/motion/bus";
import { THEME_KEY } from "./boot";
import { currentTheme, saveTheme, setTheme, watchOsTheme } from "./theme";

type Listener = (e: { matches: boolean }) => void;

function stubMatchMedia() {
  const listeners: Listener[] = [];
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener: (_: string, fn: Listener) => listeners.push(fn),
    removeEventListener: () => {},
  }));
  return (matches: boolean) => listeners.forEach((fn) => fn({ matches }));
}

describe("theme", () => {
  beforeEach(() => {
    document.head.innerHTML = `<meta name="theme-color" content="#101315" media="(prefers-color-scheme: dark)">`;
    document.documentElement.dataset.theme = "dark";
    localStorage.clear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("applies the theme, updates theme-color and announces it on the bus", () => {
    stubMatchMedia();
    const seen = vi.fn();
    const off = on("theme", seen);
    setTheme("light", false);
    off();
    expect(currentTheme()).toBe("light");
    const meta = document.querySelector('meta[name="theme-color"]');
    expect(meta?.getAttribute("content")).toBe("#E4E7E5");
    expect(meta?.hasAttribute("media")).toBe(false);
    expect(seen).toHaveBeenCalledWith("light");
  });

  it("follows the OS only while nothing is saved", () => {
    const change = stubMatchMedia();
    const stop = watchOsTheme();
    change(true);
    expect(currentTheme()).toBe("light");
    saveTheme("light");
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
    change(false);
    expect(currentTheme()).toBe("light");
    stop();
  });
});
