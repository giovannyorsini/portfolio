"use client";

import { useEffect } from "react";
import { initReveal } from "@/motion/reveal";

export function PageMotion() {
  useEffect(() => initReveal(), []);
  return null;
}
