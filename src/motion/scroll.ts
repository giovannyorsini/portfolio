import { emit } from "./bus";
import { SCROLLED_AFTER_PX, progressScale } from "./scroll-math";

const RELAYOUT_DEBOUNCE_MS = 120;

let pending = false;

function paint(): void {
  pending = false;
  const root = document.documentElement;
  const y = window.scrollY;
  const max = root.scrollHeight - window.innerHeight;
  document.querySelector(".site-header")?.classList.toggle("is-scrolled", y > SCROLLED_AFTER_PX);
  const bar = document.querySelector<HTMLElement>(".progress-bar");
  if (bar) bar.style.transform = `scaleX(${progressScale(y, max)})`;
  emit("frame", { y, vh: window.innerHeight, max });
}

export function requestPaint(): void {
  if (pending) return;
  pending = true;
  requestAnimationFrame(paint);
}

function watchScrollspy(): () => void {
  if (!("IntersectionObserver" in window)) return () => {};
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".nav-list a"));
  const byId = new Map(links.map((a) => [a.getAttribute("href")?.slice(1), a]));
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute("aria-current"));
        byId.get(entry.target.id)?.setAttribute("aria-current", "true");
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document.querySelectorAll("main > section").forEach((s) => spy.observe(s));
  return () => spy.disconnect();
}

function watchLayout(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const relayout = () => {
    emit("layout");
    requestPaint();
  };
  const debounced = () => {
    clearTimeout(timer);
    timer = setTimeout(relayout, RELAYOUT_DEBOUNCE_MS);
  };
  document.fonts?.ready.then(relayout);
  if (document.readyState === "complete") queueMicrotask(relayout);
  else window.addEventListener("load", relayout, { once: true });
  window.addEventListener("resize", debounced, { passive: true });
  const main = document.querySelector("main");
  const ro = "ResizeObserver" in window && main ? new ResizeObserver(debounced) : null;
  if (ro && main) ro.observe(main);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("load", relayout);
    window.removeEventListener("resize", debounced);
    ro?.disconnect();
  };
}

export function initScrollLayer(): () => void {
  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint, { passive: true });
  requestPaint();
  const stops = [watchScrollspy(), watchLayout()];
  return () => {
    window.removeEventListener("scroll", requestPaint);
    window.removeEventListener("resize", requestPaint);
    stops.forEach((stop) => stop());
  };
}
