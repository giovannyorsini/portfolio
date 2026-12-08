"use client";

import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";

export function Portrait() {
  const { lang } = useLang();
  return (
    <div className="about-portrait" data-reveal="">
      <figure className="portrait" role="img" aria-label={t("hero.portraitAlt", lang)}>
        <span className="portrait-mono" aria-hidden="true">
          GO
        </span>
        <T k="hero.portrait" className="portrait-note" aria-hidden="true" />
      </figure>
      <span className="portrait-rule" aria-hidden="true" />
    </div>
  );
}
