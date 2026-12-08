"use client";

import { useLang } from "@/i18n/LangProvider";
import { t, type I18nKey } from "@/i18n/messages";

const SIZES = "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw";

type Props = { id: string; width: number; height: number; alt: I18nKey };

export function Photo({ id, width, height, alt }: Props) {
  const { lang } = useLang();
  const src = (w: number) => `/img/photo-${id}-${w}.webp`;
  return (
    <div className="ph">
      <img
        src={src(960)}
        srcSet={`${src(500)} 500w, ${src(960)} 960w`}
        sizes={SIZES}
        width={width}
        height={height}
        alt={t(alt, lang)}
        loading="lazy"
        decoding="async"
        data-source="stand-in"
      />
    </div>
  );
}
