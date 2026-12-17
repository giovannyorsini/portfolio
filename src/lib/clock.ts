import type { Lang } from "@/i18n/locales";

export const MY_TZ = "America/Sao_Paulo";

const BRAZIL = new Set([
  "America/Sao_Paulo",
  "America/Rio_Branco",
  "America/Eirunepe",
  "America/Manaus",
  "America/Boa_Vista",
  "America/Porto_Velho",
  "America/Cuiaba",
  "America/Campo_Grande",
  "America/Belem",
  "America/Santarem",
  "America/Araguaina",
  "America/Fortaleza",
  "America/Recife",
  "America/Maceio",
  "America/Bahia",
  "America/Noronha",
  "Brazil/East",
  "Brazil/West",
  "Brazil/Acre",
  "Brazil/DeNoronha",
]);

const CITY: Record<string, [en: string, pt: string]> = {
  "America/New_York": ["New York", "Nova York"],
  "America/Los_Angeles": ["Los Angeles", "Los Angeles"],
  "America/Chicago": ["Chicago", "Chicago"],
  "America/Denver": ["Denver", "Denver"],
  "America/Toronto": ["Toronto", "Toronto"],
  "America/Vancouver": ["Vancouver", "Vancouver"],
  "America/Montreal": ["Montreal", "Montreal"],
  "America/Mexico_City": ["Mexico City", "Cidade do México"],
  "Europe/London": ["London", "Londres"],
};

export function isBrazil(tz: string): boolean {
  return BRAZIL.has(tz);
}

export function isValidZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

type Parts = Record<"year" | "month" | "day" | "hour" | "minute" | "second", number>;

const partsFormats = new Map<string, Intl.DateTimeFormat>();

export function partsOf(tz: string, d: Date): Parts {
  let fmt = partsFormats.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    partsFormats.set(tz, fmt);
  }
  const out: Parts = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
  for (const p of fmt.formatToParts(d)) if (p.type in out) out[p.type as keyof Parts] = Number(p.value);
  return out;
}

export function offsetMin(tz: string, d: Date): number {
  const p = partsOf(tz, d);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return Math.round((asUtc - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}

export function gmt(min: number): string {
  if (!min) return "GMT";
  const a = Math.abs(min);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `GMT${min < 0 ? "−" : "+"}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

export function span(min: number): string {
  const a = Math.abs(min);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return (h ? `${h} h` : "") + (h && m ? " " : "") + (m ? `${m} min` : "");
}

// Some engines still report these legacy IANA names.
const RENAMED: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kiev": "Europe/Kyiv",
};

export function city(tz: string, lang: Lang): string {
  const zone = RENAMED[tz] ?? tz;
  const known = CITY[zone];
  if (known) return known[lang === "pt" ? 1 : 0];
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}

export function timeStr(tz: string, d: Date, lang: Lang): string {
  const pt = lang === "pt";
  return new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", {
    timeZone: tz,
    hour: "numeric",
    minute: "2-digit",
    hour12: !pt,
  }).format(d);
}

export function handAngles(p: Pick<Parts, "hour" | "minute" | "second">): { h: number; m: number } {
  const h = p.hour % 24;
  return { h: ((h % 12) + p.minute / 60) * 30, m: (p.minute + p.second / 60) * 6 };
}

export const TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const r1 = i % 3 ? 19 : 17;
  const r2 = 21;
  const at = (r: number) => `${(24 + Math.sin(a) * r).toFixed(2)} ${(24 - Math.cos(a) * r).toFixed(2)}`;
  return `M${at(r1)}L${at(r2)}`;
}).join("");
