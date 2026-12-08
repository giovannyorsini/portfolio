"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { I18nKey } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { on } from "@/motion/bus";
import { Playground } from "./Playground";

const FACTS: { k: I18nKey; icon: ReactNode }[] = [
  {
    k: "x4.f1",
    icon: (
      <>
        <path d="M8 14.2s4.6-4.3 4.6-7.7a4.6 4.6 0 0 0-9.2 0c0 3.4 4.6 7.7 4.6 7.7z" />
        <circle cx="8" cy="6.5" r="1.6" />
      </>
    ),
  },
  { k: "x4.f2", icon: <path d="M2.5 3.2h11v7.3H7.6L4.6 13v-2.5H2.5z" /> },
  {
    k: "x4.f3",
    icon: (
      <>
        <circle cx="8" cy="8" r="5.8" />
        <path d="M8 4.8V8l2.2 1.4" />
      </>
    ),
  },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => on("ready", () => requestAnimationFrame(() => ref.current?.classList.add("is-on"))), []);

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-h">
      <div className="wrap grid hero-grid">
        <div className="hero-text" data-m-gaps="">
          <T as="p" k="x4.intro" fx="fade" className="hero-intro" />
          <T as="h1" k="x4.h1" fx="scramble" className="hero-h1 cond" id="hero-h" />
          <div className="chalk" aria-hidden="true">
            <span className="chalk-line" />
          </div>
          <T as="p" k="x4.lede" fx="fade" className="hero-lede" />
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#work">
              <T k="hero.cta1" fx="fade" />
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M10 4v11M5.5 10.5 10 15l4.5-4.5" />
              </svg>
            </a>
            <T as="a" k="hero.cta2" fx="scramble" className="btn btn-ghost" href="#contact" />
          </div>
        </div>
        <div className="hero-pg">
          <Playground />
        </div>
        <div className="hero-foot">
          <T as="p" k="hero.sig" fx="scramble" className="hero-sig cond" />
          <ul className="facts">
            {FACTS.map(({ k, icon }) => (
              <li key={k}>
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  {icon}
                </svg>
                <T k={k} fx="fade" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
