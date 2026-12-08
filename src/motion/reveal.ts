import { isReduced } from "./reduced";

const STEP_MS = 90;
const MAX_DELAY_MS = 360;

export function revealDelays(items: Element[]): number[] {
  const seen = new Map<Element | null, number>();
  return items.map((el) => {
    const i = seen.get(el.parentElement) ?? 0;
    seen.set(el.parentElement, i + 1);
    return Math.min(i * STEP_MS, MAX_DELAY_MS);
  });
}

export function initReveal(): () => void {
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  const delays = revealDelays(items);
  items.forEach((el, i) => el.style.setProperty("--d", `${delays[i]}ms`));

  if (isReduced() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );
  items.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
