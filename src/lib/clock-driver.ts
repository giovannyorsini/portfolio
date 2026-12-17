import type { Lang } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { renderHTML } from "@/i18n/render";
import { on } from "@/motion/bus";
import { isReduced } from "@/motion/reduced";
import { isScrambling, scramble } from "@/motion/scramble";
import {
  MY_TZ,
  city,
  gmt,
  handAngles,
  isBrazil,
  isValidZone,
  offsetMin,
  partsOf,
  span,
  timeStr,
} from "./clock";

const TICK_SLACK_MS = 15;

export function visitorZone(): string | null {
  const allowParam =
    process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
  const param = allowParam ? new URLSearchParams(location.search).get("tz") : null;
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return [param, device].find((tz): tz is string => !!tz && isValidZone(tz)) ?? null;
}

function currentLang(): Lang {
  return document.documentElement.lang === "pt-BR" ? "pt" : "en";
}

function put(el: Element | null, text: string, animate: boolean): void {
  if (!el) return;
  if (animate) {
    scramble(el, text);
    return;
  }
  if (isScrambling(el)) return;
  if (el.textContent !== text.replace(/\*/g, "")) el.innerHTML = renderHTML(text);
}

function rotate(el: Element | null, deg: number): void {
  if (el instanceof SVGElement) el.style.transform = `rotate(${deg}deg)`;
}

export function startClocks(): () => void {
  const visitor = visitorZone();
  const showVisitor = visitor !== null && !isBrazil(visitor);
  const mine = document.getElementById("clk-me");
  const yours = document.getElementById("clk-you");
  const diff = document.querySelector<HTMLElement>(".clk-diff");
  const ctTime = document.querySelector<HTMLElement>(".ct-time");
  const ctText = document.querySelector(".ct-time-t");

  if (showVisitor) {
    if (yours) yours.hidden = false;
    if (diff) diff.hidden = false;
  } else document.querySelector(".pc-clocks")?.classList.add("is-single");
  if (ctTime) ctTime.hidden = false;

  const clocks = [
    { el: mine, tz: MY_TZ },
    { el: showVisitor ? yours : null, tz: visitor ?? MY_TZ },
  ];
  // The second hand only moves forward from where it started.
  const loadSec = Math.floor(Date.now() / 1000);
  const loadS = partsOf(MY_TZ, new Date(loadSec * 1000)).second;

  const render = (animate: boolean) => {
    const lang = currentLang();
    const now = new Date();
    const sec = Math.floor(now.getTime() / 1000);
    clocks.forEach(({ el, tz }, i) => {
      if (!el) return;
      const angles = handAngles(partsOf(tz, now));
      rotate(el.querySelector(".dial-h"), angles.h);
      rotate(el.querySelector(".dial-m"), angles.m);
      rotate(el.querySelector(".dial-s"), (sec - loadSec + loadS) * 6);
      put(el.querySelector(".clk-time"), timeStr(tz, now, lang), animate);
      if (i === 1) put(el.querySelector(".clk-c"), `${city(tz, lang)}, ${gmt(offsetMin(tz, now))}`, animate);
    });
    if (showVisitor && visitor) {
      const d = offsetMin(MY_TZ, now) - offsetMin(visitor, now);
      const text =
        d === 0
          ? t("x4.clk.same", lang)
          : t(d > 0 ? "x4.clk.ahead" : "x4.clk.behind", lang).replace("{n}", span(d));
      put(diff, text, animate);
    }
    const [before = "", after = ""] = t("x4.ct.time", lang).split("{t}");
    put(ctText, `${before}*${timeStr(MY_TZ, now, lang)}*${after}`, animate);
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const tick = () => {
    if (!document.hidden) render(false);
    const ms = isReduced() ? 60_000 - (Date.now() % 60_000) : 1000 - (Date.now() % 1000);
    timer = setTimeout(tick, ms + TICK_SLACK_MS);
  };
  tick();
  const stop = on("lang", () => render(!isReduced()));
  return () => {
    clearTimeout(timer);
    stop();
  };
}
