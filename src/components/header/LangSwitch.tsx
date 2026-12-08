"use client";

import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";

export function LangSwitch() {
  const { lang, switchLang } = useLang();
  return (
    <div className="lang" role="group" aria-label={t("ui.lang", lang)}>
      <button
        className="lang-btn"
        type="button"
        data-lang="en"
        aria-pressed={lang === "en"}
        lang="en"
        onClick={() => switchLang("en")}
      >
        EN
      </button>
      <span className="lang-sep" aria-hidden="true">
        /
      </span>
      <button
        className="lang-btn"
        type="button"
        data-lang="pt"
        aria-pressed={lang === "pt"}
        lang="pt-BR"
        onClick={() => switchLang("pt")}
      >
        PT
      </button>
    </div>
  );
}
