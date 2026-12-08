import { emit } from "./bus";

const QUERY = "(prefers-reduced-motion: reduce)";

export function isReduced(): boolean {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

export function watchReducedMotion(): () => void {
  const mq = window.matchMedia(QUERY);
  const onChange = () => emit("motion", !mq.matches);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
