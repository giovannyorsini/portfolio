export type Theme = "dark" | "light";

export const THEME_KEY = "go-x-theme";

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

// Self-contained: it is serialized into the inline boot script.
export function resolveTheme(param: string | null, saved: string | null, prefersLight: boolean): Theme {
  for (const v of [param, saved]) if (v === "dark" || v === "light") return v;
  return prefersLight ? "light" : "dark";
}

function boot(key: string, resolve: typeof resolveTheme) {
  const d = document.documentElement;
  let param: string | null = null;
  let saved: string | null = null;
  try {
    param = new URLSearchParams(location.search).get("theme");
  } catch {}
  try {
    saved = localStorage.getItem(key);
  } catch {}
  const light = !!window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;
  d.setAttribute("data-theme", resolve(param, saved, light));
  d.className = d.className.replace("no-js", "js");
}

export const BOOT_SCRIPT = `(${boot.toString()})(${JSON.stringify(THEME_KEY)},${resolveTheme.toString()})`;
