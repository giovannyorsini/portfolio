"use client";

import { useEffect } from "react";
import { emit } from "@/motion/bus";
import { initReveal } from "@/motion/reveal";
import { initScrollLayer } from "@/motion/scroll";
import { initSmoothScroll } from "@/motion/smooth";

export function PageMotion() {
  useEffect(() => {
    const stops = [initScrollLayer(), initReveal(), initSmoothScroll()];
    emit("ready");
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
