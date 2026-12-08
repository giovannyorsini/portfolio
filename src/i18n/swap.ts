import { isReduced } from "@/motion/reduced";
import { scramble, setContent } from "@/motion/scramble";
import { HTML_LANG, type Lang } from "./locales";
import { isI18nKey, message } from "./messages";
import { LANG_COOKIE } from "./negotiate";

const IN_VIEW_MARGIN = 40;
const STAGGER_MS = 24;
const MAX_STAGGER_MS = 260;
const ONE_YEAR_S = 60 * 60 * 24 * 365;

export function inView(el: Element): boolean {
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return false;
  return r.bottom > -IN_VIEW_MARGIN && r.top < window.innerHeight + IN_VIEW_MARGIN;
}

function fadeSwap(el: HTMLElement, value: string): void {
  setContent(el, value);
  el.classList.remove("i18n-fade");
  void el.offsetWidth;
  el.classList.add("i18n-fade");
}

export function applyLang(lang: Lang, animate: boolean): void {
  const root = document.documentElement;
  root.lang = HTML_LANG[lang];
  const motion = animate && !isReduced();
  const scrambleAll = root.dataset.swap === "scramble";
  let order = 0;
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (!key || !isI18nKey(key)) return;
    const value = message(key, lang);
    const fx = scrambleAll ? "scramble" : (el.dataset.fx ?? "instant");
    if (!motion || fx === "instant" || !inView(el)) setContent(el, value);
    else if (fx === "scramble") scramble(el, value, Math.min(order++ * STAGGER_MS, MAX_STAGGER_MS));
    else fadeSwap(el, value);
  });
}

export function saveLang(lang: Lang): void {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${ONE_YEAR_S}; samesite=lax${secure}`;
}
