import { useSyncExternalStore } from "react";
import { THEME_COLOR } from "@/lib/site";
import { emit } from "@/motion/bus";
import { isReduced } from "@/motion/reduced";
import { THEME_KEY, isTheme, type Theme } from "./boot";

const REVEAL_MS = 620;
const REVEAL_EASE = "cubic-bezier(.22, 1, .36, 1)";
const CROSSFADE_MS = 320;

let crossfadeTimer: ReturnType<typeof setTimeout> | undefined;

export function currentTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  return isTheme(theme) ? theme : "dark";
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => "dark");
}

function commit(theme: Theme, animate: boolean): void {
  const root = document.documentElement;
  if (animate && !isReduced()) {
    root.classList.add("theme-anim");
    clearTimeout(crossfadeTimer);
    crossfadeTimer = setTimeout(() => root.classList.remove("theme-anim"), CROSSFADE_MS);
  }
  root.dataset.theme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", THEME_COLOR[theme]);
    meta.removeAttribute("media");
  });
  emit("theme", theme);
}

function revealFromButton(theme: Theme): void {
  const r = document.querySelector(".theme-btn")?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : window.innerWidth;
  const y = r ? r.top + r.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => commit(theme, false));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: REVEAL_EASE, pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
}

export function setTheme(theme: Theme, animate: boolean): void {
  const canReveal =
    "startViewTransition" in document && document.documentElement.hasAttribute("data-vt-theme");
  if (animate && !isReduced() && canReveal) revealFromButton(theme);
  else commit(theme, animate);
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

function hasThemeChoice(): boolean {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {}
  return !!saved || !!new URLSearchParams(location.search).get("theme");
}

export function watchOsTheme(): () => void {
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const onChange = (e: MediaQueryListEvent) => {
    if (!hasThemeChoice()) setTheme(e.matches ? "light" : "dark", true);
  };
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
