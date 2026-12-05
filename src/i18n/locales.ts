export const ROUTE_LOCALES = ["en", "pt-br"] as const;
export type RouteLocale = (typeof ROUTE_LOCALES)[number];
export type Lang = "en" | "pt";

export const HTML_LANG: Record<Lang, string> = { en: "en", pt: "pt-BR" };

export function isRouteLocale(value: string): value is RouteLocale {
  return (ROUTE_LOCALES as readonly string[]).includes(value);
}

export function langOf(locale: RouteLocale): Lang {
  return locale === "pt-br" ? "pt" : "en";
}

export function pathOf(lang: Lang): string {
  return lang === "pt" ? "/pt-br" : "/";
}
