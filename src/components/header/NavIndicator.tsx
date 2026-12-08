"use client";

import { useEffect, useRef } from "react";
import { on } from "@/motion/bus";

export function NavIndicator() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ind = ref.current;
    const nav = ind?.parentElement;
    const list = nav?.querySelector(".nav-list");
    if (!ind || !nav || !list) return;
    const place = () => {
      const a = list.querySelector("a[aria-current]");
      if (!a || !nav.offsetWidth) {
        ind.style.opacity = "0";
        return;
      }
      const nb = nav.getBoundingClientRect();
      const ab = a.getBoundingClientRect();
      ind.style.opacity = "1";
      ind.style.width = `${ab.width}px`;
      ind.style.transform = `translateX(${ab.left - nb.left}px)`;
    };
    const observer = new MutationObserver(place);
    observer.observe(list, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    const stops = [on("swapped", place), on("layout", place)];
    return () => {
      observer.disconnect();
      stops.forEach((stop) => stop());
    };
  }, []);

  return <span ref={ref} className="nav-ind" aria-hidden="true" />;
}
