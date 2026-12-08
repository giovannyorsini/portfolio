"use client";

import { useRef, type RefObject } from "react";
import { Picture } from "@/components/media/Picture";
import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { on } from "@/motion/bus";
import { ScrollTrigger, useGSAP } from "@/motion/gsap";
import { isReduced } from "@/motion/reduced";
import { parallaxTransforms } from "@/motion/scroll-math";

const DESK_SIZES = "(max-width: 767px) calc((100vw - 72px) * 0.74), 520px";
const PHONE_SIZES = "(max-width: 767px) calc((100vw - 72px) * 0.21), 150px";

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
      return on("motion", () => apply(trigger.progress));
    },
    { scope: figure },
  );
}

export function ProjectPreview() {
  const { lang } = useLang();
  const ref = useRef<HTMLElement>(null);
  useParallax(ref);
  return (
    <figure ref={ref} className="cp">
      <T k="work.preview" className="cp-tag" aria-hidden="true" />
      <div className="cp-desk">
        <div className="cp-bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <Picture
          key={`desk-${lang}`}
          name={`nebula-desktop-${lang}`}
          sizes={DESK_SIZES}
          alt={t("work.previewAlt", lang)}
          className="cp-screen"
        />
      </div>
      <div className="cp-phone">
        <Picture
          key={`phone-${lang}`}
          name={`nebula-mobile-${lang}`}
          sizes={PHONE_SIZES}
          alt=""
          className="cp-screen"
        />
      </div>
    </figure>
  );
}
