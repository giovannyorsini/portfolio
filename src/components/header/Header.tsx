"use client";

import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { LangSwitch } from "./LangSwitch";
import { Menu, useMenu } from "./Menu";
import { NAV } from "./nav";
import { NavIndicator } from "./NavIndicator";
import { ThemeButton } from "./ThemeButton";

export function Header() {
  const { lang } = useLang();
  const { open, toggle, close, menuRef, buttonRef } = useMenu();
  return (
    <>
      <div className="progress" aria-hidden="true">
        <span className="progress-bar" />
      </div>
      <header className="site-header" id="top">
        <div className="wrap header-inner">
          <a className="brand" href="#top" aria-label={t("ui.home", lang)}>
            <span className="brand-mark" aria-hidden="true">
              GO
            </span>
            <span className="brand-name">Giovanny Orsini</span>
          </a>
          <nav className="nav" aria-label={t("ui.nav", lang)}>
            <ul className="nav-list">
              {NAV.map(({ href, k }) => (
                <li key={href}>
                  <T as="a" k={k} fx="scramble" href={href} />
                </li>
              ))}
            </ul>
            <NavIndicator />
          </nav>
          <div className="controls">
            <LangSwitch />
            <ThemeButton />
            <button
              ref={buttonRef}
              className="icon-btn menu-btn"
              type="button"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={t(open ? "ui.menu.close" : "ui.menu.open", lang)}
              onClick={toggle}
            >
              <span className="menu-lines" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>
      <Menu menuRef={menuRef} onNavigate={close} />
    </>
  );
}
