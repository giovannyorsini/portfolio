import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { isReduced } from "./reduced";
import { ANCHOR_GAP_PX, LENIS_LERP, anchorDuration, expoOut } from "./scroll-math";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function smoothingAllowed(fine: MediaQueryList): boolean {
  return fine.matches && !isReduced() && !document.documentElement.classList.contains("menu-open");
}

function headerOffset(): number {
  return (document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0) + ANCHOR_GAP_PX;
}

function focusTarget(el: HTMLElement): void {
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function glide(lenis: Lenis, target: HTMLElement | null): void {
  const to = target ? target.getBoundingClientRect().top + window.scrollY - headerOffset() : 0;
  const done = () => target && focusTarget(target);
  if (isReduced()) {
    window.scrollTo({ top: to, behavior: "instant" });
    done();
    return;
  }
  lenis.scrollTo(to, {
    duration: anchorDuration(Math.abs(to - window.scrollY)) / 1000,
    easing: expoOut,
    lock: false,
    onComplete: done,
  });
}

export function initSmoothScroll(): () => void {
  if (new URLSearchParams(location.search).get("smooth") === "off") return () => {};
  const root = document.documentElement;
  const fine = window.matchMedia(FINE_POINTER);
  const lenis = new Lenis({
    lerp: LENIS_LERP,
    smoothWheel: true,
    syncTouch: false,
    allowNestedScroll: true,
    autoRaf: false,
    virtualScroll: (data) => data.event.type === "wheel" && smoothingAllowed(fine) && !data.event.ctrlKey,
  });
  root.classList.add("has-smooth");

  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  const interrupt = () => {
    if (!lenis.isScrolling) return;
    lenis.stop();
    lenis.start();
  };
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href")?.slice(1) ?? "";
    const el = id ? document.getElementById(id) : null;
    if (!el && id !== "top") return;
    e.preventDefault();
    history.replaceState(history.state, "", `#${id}`);
    // Wait a frame so the mobile menu can close and release inert first.
    requestAnimationFrame(() => glide(lenis, id === "top" ? null : el));
  };

  const inputs = ["keydown", "pointerdown", "touchstart"] as const;
  inputs.forEach((ev) => window.addEventListener(ev, interrupt, { passive: true }));
  document.addEventListener("click", onClick);
  return () => {
    inputs.forEach((ev) => window.removeEventListener(ev, interrupt));
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(tick);
    lenis.destroy();
    root.classList.remove("has-smooth");
  };
}
