import type { Lang } from "./locales";

export const LANG_COOKIE = "go-x-lang";

type Range = { tag: string; q: number; order: number };

function parseRange(part: string, order: number): Range | null {
  const [rawTag = "", ...params] = part.trim().split(";");
  const tag = rawTag.trim().toLowerCase();
  if (!/^[a-z]{1,8}(-[a-z0-9]{1,8})*$|^\*$/.test(tag)) return null;
  const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
  const q = qParam ? Number(qParam.slice(2)) : 1;
  if (!Number.isFinite(q) || q <= 0 || q > 1) return null;
  return { tag, q, order };
}

export function negotiateLang(acceptLanguage: string | null | undefined): Lang {
  const ranges = (acceptLanguage ?? "")
    .split(",")
    .map(parseRange)
    .filter((r): r is Range => r !== null && r.tag !== "*")
    .sort((a, b) => b.q - a.q || a.order - b.order);
  return ranges[0]?.tag.split("-")[0] === "pt" ? "pt" : "en";
}

export function savedLang(value: string | undefined): Lang | null {
  return value === "pt" || value === "en" ? value : null;
}
