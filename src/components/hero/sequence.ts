import type { Lang } from "@/i18n/locales";
import { isI18nKey, t } from "@/i18n/messages";
import { playgroundSchedule } from "@/lib/playground-schedule";
import { emit } from "@/motion/bus";
import { gsap } from "@/motion/gsap";
import { isReduced } from "@/motion/reduced";
import { scramble, scrambleTo } from "@/motion/scramble";
import { LINKS, quote } from "./code";
import type { Tab } from "./Playground";

type State = "busy" | "done";

export type Sequence = {
  play: () => void;
  finish: (tab: Tab) => void;
  isRunning: () => boolean;
  relabel: (lang: Lang) => void;
  stop: () => void;
};

const STATE_KEY = { busy: "x4.pg.busy", done: "x4.pg.done" } as const;

export function createSequence(pg: HTMLElement, select: (tab: Tab, animate: boolean) => void): Sequence {
  const codePanel = pg.querySelector<HTMLElement>("#pg-code");
  const codeEl = codePanel?.querySelector("code");
  const pre = codePanel?.querySelector("pre");
  const stateEl = pg.querySelector<HTMLElement>(".pg-state");
  const stateText = pg.querySelector(".pg-state-t");
  const caret = document.createElement("span");
  caret.className = "caret";
  caret.setAttribute("aria-hidden", "true");
  let timeline: gsap.core.Timeline | null = null;

  const tokens = () => Array.from(codeEl?.querySelectorAll<HTMLElement>(".tk:not(.ws)") ?? []);
  const lang = (): Lang => (document.documentElement.lang === "pt-BR" ? "pt" : "en");
  const clearHot = () => codeEl?.querySelectorAll(".cl.is-hot").forEach((l) => l.classList.remove("is-hot"));

  function setState(state: State, animate: boolean): void {
    if (!stateEl || !stateText) return;
    stateEl.dataset.s = state;
    const text = t(STATE_KEY[state], lang());
    if (animate) scrambleTo(stateText, text);
    else stateText.textContent = text;
  }

  function stop(): void {
    timeline?.kill();
    timeline = null;
    pg.classList.remove("is-typing", "is-building");
    pg.removeAttribute("aria-busy");
    codePanel?.removeAttribute("aria-hidden");
    if (pre) pre.tabIndex = 0;
    clearHot();
    pg.querySelectorAll("[data-part]").forEach((p) => p.classList.remove("is-on"));
    caret.remove();
  }

  function finish(tab: Tab): void {
    const wasRunning = timeline !== null;
    stop();
    tokens().forEach((tk) => tk.classList.add("on"));
    setState("done", false);
    select(tab, wasRunning);
    emit("played");
  }

  function play(): void {
    stop();
    const list = tokens();
    list.forEach((tk) => tk.classList.remove("on"));
    pg.classList.add("is-typing", "is-building");
    pg.setAttribute("aria-busy", "true");
    codePanel?.setAttribute("aria-hidden", "true");
    // Nothing focusable may sit inside an aria-hidden region.
    if (pre) pre.tabIndex = -1;
    setState("busy", false);
    select("code", false);

    const s = playgroundSchedule(
      list.map((tk) => ({ length: tk.textContent?.length ?? 0, eol: tk.dataset.eol === "1" })),
      LINKS.length,
    );
    const at = (ms: number) => ms / 1000;
    const tl = gsap.timeline();
    list.forEach((tk, i) =>
      tl.call(
        () => {
          tk.classList.add("on");
          tk.after(caret);
        },
        [],
        at(s.on[i] ?? 0),
      ),
    );
    tl.call(
      () => {
        caret.remove();
        pg.classList.remove("is-typing");
      },
      [],
      at(s.typed),
    );
    LINKS.forEach(([line], j) =>
      tl.call(
        () => {
          clearHot();
          codeEl?.querySelector(`.cl[data-l="${line}"]`)?.classList.add("is-hot");
        },
        [],
        at(s.hot[j] ?? 0),
      ),
    );
    tl.call(
      () => {
        clearHot();
        select("prev", true);
      },
      [],
      at(s.preview),
    );
    LINKS.forEach(([, part], j) =>
      tl.call(
        () => pg.querySelectorAll(`[data-part="${part}"]`).forEach((p) => p.classList.add("is-on")),
        [],
        at(s.parts[j] ?? 0),
      ),
    );
    tl.call(() => finish("prev"), [], at(s.finish));
    timeline = tl;
  }

  function relabel(next: Lang): void {
    codeEl?.querySelectorAll<HTMLElement>(".tk[data-k]").forEach((el) => {
      const key = el.dataset.k;
      if (!key || !isI18nKey(key)) return;
      const text = quote(t(key, next));
      if (isReduced() || codePanel?.hidden || timeline) el.textContent = text;
      else scramble(el, text);
    });
    const state = stateEl?.dataset.s === "busy" ? "busy" : "done";
    setState(state, true);
  }

  return { play, finish, isRunning: () => timeline !== null, relabel, stop };
}
