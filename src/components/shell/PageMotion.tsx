"use client";

import { useEffect } from "react";
import { startClocks } from "@/lib/clock-driver";
import { emit } from "@/motion/bus";
import { initReveal } from "@/motion/reveal";
import { initScrollLayer } from "@/motion/scroll";
import { initSmoothScroll } from "@/motion/smooth";

export function PageMotion() {
  useEffect(() => {
    const stops = [initScrollLayer(), initReveal(), initSmoothScroll(), startClocks()];
    emit("ready");
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
