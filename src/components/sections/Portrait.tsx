"use client";

import { Picture } from "@/components/media/Picture";
import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";

const SIZES = "(max-width: 767px) min(326px, calc(100vw - 74px)), (max-width: 1023px) 30vw, 380px";

export function Portrait() {
  const { lang } = useLang();
  return (
    <div className="about-portrait" data-reveal="">
      <figure className="portrait">
        <Picture name="portrait" sizes={SIZES} alt={t("hero.portraitAlt", lang)} />
      </figure>
      <span className="portrait-rule" aria-hidden="true" />
    </div>
  );
}
