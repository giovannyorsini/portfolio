import { t } from "@/i18n/messages";
import { say } from "@/lib/announce";
import { DRAW_MS, MZ_TARGETS, STAGGER_MS, easeOutCubic, tag, tickMarks, type Box } from "@/lib/measure";
import { on } from "@/motion/bus";
import { isReduced } from "@/motion/reduced";
import { clamp } from "@/motion/scroll-math";

const KEY = "go-x4-measure";
const NEW_PING_MS = 4000;
const AFTER_LANG_MS = 700;
const RELAYOUT_DEBOUNCE_MS = 120;
const SMALL_QUERY = "(max-width: 767px)";
const HOVERABLE = "h1, h2, h3, h4, p, li, a, button, kbd, time";

type Els = {
  btn: HTMLButtonElement;
  svg: SVGSVGElement;
  cols: SVGGElement;
  items: SVGGElement;
  tip: HTMLElement;
};

function lang() {
  return document.documentElement.lang === "pt-BR" ? "pt" : "en";
}

function session(write?: string): string | null {
  try {
    if (write !== undefined) sessionStorage.setItem(KEY, write);
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function initMeasureMode({ btn, svg, cols, items, tip }: Els): () => void {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const state = {
    on: false,
    t0: 0,
    raf: 0,
    targets: [] as [Element, string][],
    hover: null as Element | null,
  };

  const refresh = () => {
    const small = window.innerWidth < 768;
    state.targets = MZ_TARGETS.filter(([, , keep]) => !small || keep).flatMap(([sel, name]) =>
      Array.from(document.querySelectorAll(sel), (el) => [el, name] as [Element, string]),
    );
  };

  const draw = (now: number) => {
    if (!state.on || !header) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const hb = header.getBoundingClientRect().bottom;
    const age = state.t0 ? now - state.t0 : 1e9;
    const labels: Box[] = [];
    let out = "";
    let n = 0;
    const prog = (i: number) => (state.t0 ? easeOutCubic(clamp((age - i * STAGGER_MS) / DRAW_MS, 0, 1)) : 1);

    const wrap = document.querySelector(".hero .wrap")?.getBoundingClientRect();
    if (wrap) {
      const cs = getComputedStyle(root);
      const count = parseInt(cs.getPropertyValue("--cols"), 10) || 12;
      const gap = parseFloat(cs.getPropertyValue("--gap")) || 24;
      const cw = (wrap.width - (count - 1) * gap) / count;
      const k0 = prog(0).toFixed(2);
      let colsOut = "";
      for (let c = 0; c < count; c++) {
        colsOut += `<rect class="mz-col" x="${(wrap.left + c * (cw + gap)).toFixed(1)}" y="0" width="${cw.toFixed(1)}" height="${vh}" opacity="${k0}"/>`;
      }
      const gx = wrap.left + cw;
      const gy = hb + 18;
      colsOut += `<path class="mz-line" d="M${gx} ${gy}H${gx + gap}${tickMarks(gx, gy)}${tickMarks(gx + gap, gy)}" opacity="${k0}"/>`;
      colsOut += tag(gx + gap / 2 + 44, gy, `gutter ${Math.round(gap)}`, prog(0), labels, vw) ?? "";
      cols.innerHTML = colsOut;
    }

    for (const [el, name] of state.targets) {
      if (el.closest("[hidden]")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < hb || r.top > vh || r.right < 0 || r.left > vw) continue;
      const k = prog(++n);
      const L = Math.round(r.left) + 0.5;
      const R = Math.round(r.right) - 0.5;
      const T = Math.round(r.top) + 0.5;
      const B = Math.round(r.bottom) - 0.5;
      const dash = `pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - k).toFixed(3)}"`;
      out += `<rect class="mz-box" x="${L}" y="${T}" width="${R - L}" height="${B - T}" opacity="${(0.7 * k).toFixed(2)}"/>`;
      const text = `<${name}> ${Math.round(r.width)} × ${Math.round(r.height)}`;
      let y = T - 12;
      let label: string | null = null;
      for (let i = 0; i < 4 && !label; i++) {
        if (y - 8 < hb + 2) y = T + 12;
        label = tag((L + R) / 2, y, text, k, labels, vw);
        if (!label) y -= 19;
      }
      if (!label) continue;
      out += `<path class="mz-line" d="M${L} ${T - 2}V${y - 5}M${R} ${T - 2}V${y - 5}" opacity="${(0.6 * k).toFixed(2)}"/>`;
      out += `<path class="mz-line" d="M${L} ${y}H${R}" ${dash}/>`;
      out += `<path class="mz-line" d="${tickMarks(L, y)}${tickMarks(R, y)}" opacity="${k.toFixed(2)}"/>`;
      if (r.height >= 36 && R + 14 < vw - 4) {
        const x = R + 10;
        out += `<path class="mz-line" d="M${R + 2} ${T}H${x + 4}M${R + 2} ${B}H${x + 4}" opacity="${(0.6 * k).toFixed(2)}"/>`;
        out += `<path class="mz-line" d="M${x} ${T}V${B}" ${dash}/>`;
        out += `<path class="mz-line" d="${tickMarks(x, T)}${tickMarks(x, B)}" opacity="${k.toFixed(2)}"/>`;
      }
      out += label;
    }

    if (vw >= 768) {
      for (const box of document.querySelectorAll("[data-m-gaps]")) {
        const kids = Array.from(box.children).filter((e) => (e as HTMLElement).offsetHeight > 0);
        const x = box.getBoundingClientRect().left - 14;
        for (let i = 1; i < kids.length; i++) {
          const a = kids[i - 1]?.getBoundingClientRect();
          const b = kids[i]?.getBoundingClientRect();
          if (!a || !b) continue;
          const g = b.top - a.bottom;
          if (g < 6 || a.bottom < hb || b.top > vh) continue;
          const k = prog(++n);
          out += `<path class="mz-line" d="M${x} ${a.bottom}V${b.top}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
          out += `<path class="mz-line" d="${tickMarks(x, a.bottom)}${tickMarks(x, b.top)}" opacity="${k.toFixed(2)}"/>`;
          if (g >= 16) out += tag(x - 20, (a.bottom + b.top) / 2, String(Math.round(g)), k, labels, vw) ?? "";
        }
      }
    }

    if (state.hover) {
      const hr = state.hover.getBoundingClientRect();
      out += `<rect class="mz-hover" x="${hr.left}" y="${hr.top}" width="${hr.width}" height="${hr.height}"/>`;
    }
    items.innerHTML = out;
    if (state.t0 && age < DRAW_MS + n * STAGGER_MS + 60) state.raf = requestAnimationFrame(draw);
    else state.t0 = 0;
  };

  const paint = () => {
    cancelAnimationFrame(state.raf);
    state.raf = requestAnimationFrame(draw);
  };

  const setMeasure = (next: boolean, announce: boolean) => {
    state.on = next;
    btn.setAttribute("aria-pressed", String(next));
    root.classList.toggle("is-measuring", next);
    svg.toggleAttribute("hidden", !next);
    if (!next) {
      tip.hidden = true;
      state.hover = null;
      cancelAnimationFrame(state.raf);
    } else {
      refresh();
      state.t0 = isReduced() ? 0 : performance.now();
      paint();
    }
    session(next ? "1" : "0");
    if (announce) say(t(next ? "x4.mz.on" : "x4.mz.off", lang()));
  };

  const show = () => {
    if (!btn.hidden) return;
    btn.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => btn.classList.add("is-in")));
    setTimeout(() => btn.classList.remove("is-new"), NEW_PING_MS);
    if (session() === "1" || new URLSearchParams(location.search).get("measure") === "on")
      setMeasure(true, false);
  };

  const onKey = (e: KeyboardEvent) => {
    if ((e.key !== "m" && e.key !== "M") || e.ctrlKey || e.metaKey || e.altKey || btn.hidden) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (root.classList.contains("menu-open")) return;
    setMeasure(!state.on, true);
  };

  const onMove = (e: MouseEvent) => {
    if (!state.on || !fine.matches) return;
    let el = (e.target as Element | null)?.closest?.(HOVERABLE) ?? null;
    if (el?.closest(".mz-btn, .site-header, #menu")) el = null;
    state.hover = el;
    if (!el) {
      tip.hidden = true;
      paint();
      return;
    }
    const cs = getComputedStyle(el);
    const family = (cs.fontFamily.split(",")[0] ?? "").replace(/["']/g, "");
    const lh = cs.lineHeight === "normal" ? "normal" : `${Math.round(parseFloat(cs.lineHeight))}px`;
    tip.textContent = `<${el.tagName.toLowerCase()}> ${Math.round(parseFloat(cs.fontSize))}px / ${lh}, ${family} ${cs.fontWeight}`;
    tip.hidden = false;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const x = e.clientX + 16 + w > window.innerWidth - 8 ? e.clientX - w - 12 : e.clientX + 16;
    const y = e.clientY + 18 + h > window.innerHeight - 8 ? e.clientY - h - 12 : e.clientY + 18;
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    paint();
  };

  const onLeave = () => {
    if (!state.on) return;
    state.hover = null;
    tip.hidden = true;
    paint();
  };

  // Reveals, swaps and tab changes move things after the last scroll, so re-measure when they settle.
  const onSettle = (e: Event) => {
    if (state.on && !(e.target as Element | null)?.closest?.(".mz-btn")) paint();
  };

  const relayout = () => {
    if (!state.on) return;
    refresh();
    paint();
  };

  // On mobile the toggle waits below the hero so it doesn't cover the hero buttons.
  const small = window.matchMedia(SMALL_QUERY);
  let heroInView = false;
  const tuck = () => btn.classList.toggle("is-tucked", small.matches && heroInView);
  const hero = document.querySelector(".hero");
  const heroWatch = hero
    ? new IntersectionObserver(([entry]) => {
        heroInView = !!entry?.isIntersecting;
        tuck();
      })
    : null;
  if (hero) heroWatch?.observe(hero);
  small.addEventListener("change", tuck);

  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  let langTimer: ReturnType<typeof setTimeout> | undefined;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(relayout, RELAYOUT_DEBOUNCE_MS);
  };
  const onClick = () => setMeasure(!state.on, true);

  btn.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  document.addEventListener("mousemove", onMove, { passive: true });
  document.addEventListener("mouseleave", onLeave);
  document.addEventListener("transitionend", onSettle, true);
  document.addEventListener("animationend", onSettle, true);
  window.addEventListener("resize", onResize, { passive: true });
  const stops = [
    on("played", show),
    on("frame", () => state.on && draw(performance.now())),
    on("theme", () => state.on && paint()),
    on("layout", relayout),
    on("lang", () => {
      clearTimeout(langTimer);
      langTimer = setTimeout(relayout, AFTER_LANG_MS);
    }),
  ];

  return () => {
    stops.forEach((stop) => stop());
    clearTimeout(resizeTimer);
    clearTimeout(langTimer);
    cancelAnimationFrame(state.raf);
    heroWatch?.disconnect();
    small.removeEventListener("change", tuck);
    btn.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseleave", onLeave);
    document.removeEventListener("transitionend", onSettle, true);
    document.removeEventListener("animationend", onSettle, true);
    window.removeEventListener("resize", onResize);
  };
}
