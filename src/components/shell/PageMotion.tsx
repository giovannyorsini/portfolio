"use client";

import { useEffect } from "react";
import { emit } from "@/motion/bus";
import { initReveal } from "@/motion/reveal";
import { initSmoothScroll } from "@/motion/smooth";

export function PageMotion() {
  useEffect(() => {
    const stops = [initReveal(), initSmoothScroll()];
    emit("ready");
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
