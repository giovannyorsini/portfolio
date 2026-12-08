"use client";

import { useRef, type RefObject } from "react";
import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { on } from "@/motion/bus";
import { ScrollTrigger, useGSAP } from "@/motion/gsap";
import { isReduced } from "@/motion/reduced";
import { parallaxTransforms } from "@/motion/scroll-math";

function useParallax(figure: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const art = figure.current?.parentElement;
      const desk = figure.current?.querySelector<HTMLElement>(".cp-desk");
      const phone = figure.current?.querySelector<HTMLElement>(".cp-phone");
      if (!art || !desk || !phone) return;
      const apply = (progress: number) => {
        const { desk: d, phone: p } = isReduced() ? { desk: "", phone: "" } : parallaxTransforms(progress);
        desk.style.transform = d;
        phone.style.transform = p;
      };
      const trigger = ScrollTrigger.create({
        trigger: art,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      const stop = on("motion", () => apply(trigger.progress));
      return stop;
    },
    { scope: figure },
  );
}

const HERO_LINES = (
  <>
    <i />
    <i />
  </>
);

export function ConceptArtboard() {
  const { lang } = useLang();
  const ref = useRef<HTMLElement>(null);
  useParallax(ref);
  return (
    <figure ref={ref} className="cp" role="img" aria-label={t("work.previewAlt", lang)}>
      <T k="work.preview" className="cp-tag" aria-hidden="true" />
      <div className="cp-desk" aria-hidden="true">
        <div className="cp-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="cp-nav">
          <span className="cp-logo" />
          <span className="cp-links">
            <i />
            <i />
            <i />
          </span>
          <span className="cp-pill" />
        </div>
        <div className="cp-hero">
          <div className="cp-hero-t">
            {HERO_LINES}
            <b />
            <u />
          </div>
          <svg
            className="cp-car"
            viewBox="0 0 240 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M8 58c0-6 4-10 12-12l36-6 30-20c6-4 12-6 20-6h46c10 0 18 4 26 10l18 14 22 4c8 2 12 6 12 12v6H8z"
              opacity=".9"
            />
            <path d="M92 40l18-16c4-3 8-4 14-4h30c6 0 12 2 16 6l14 14z" opacity=".55" />
            <circle cx="58" cy="64" r="12" />
            <circle cx="184" cy="64" r="12" />
            <path d="M20 52h10M206 50h14" opacity=".6" />
          </svg>
        </div>
        <div className="cp-cards">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="cp-phone" aria-hidden="true">
        <div className="cp-hero">
          <div className="cp-hero-t">
            {HERO_LINES}
            <u />
          </div>
        </div>
        <div className="cp-rows">
          <i />
          <i />
          <i />
        </div>
      </div>
    </figure>
  );
}
