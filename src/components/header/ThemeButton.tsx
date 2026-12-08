"use client";

import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { saveTheme, setTheme, useTheme } from "@/theme/theme";

export function ThemeButton() {
  const theme = useTheme();
  const { lang } = useLang();
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    saveTheme(next);
    setTheme(next, true);
  };
  return (
    <button
      className="icon-btn theme-btn"
      type="button"
      aria-label={t(theme === "dark" ? "ui.theme.toLight" : "ui.theme.toDark", lang)}
      onClick={toggle}
    >
      <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <mask id="theme-cut">
          <rect x="-6" y="-6" width="36" height="36" fill="#fff" />
          <circle className="theme-moon-cut" cx="17" cy="7.5" r="6" fill="#000" />
        </mask>
        <circle className="theme-core" cx="12" cy="12" r="4.5" mask="url(#theme-cut)" />
        <path
          className="theme-rays"
          d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5"
        />
      </svg>
    </button>
  );
}
