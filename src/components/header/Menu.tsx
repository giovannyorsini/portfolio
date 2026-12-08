"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { T } from "@/i18n/T";
import { isReduced } from "@/motion/reduced";
import { NAV } from "./nav";

const HIDE_DELAY_MS = 280;
const FOCUS_DELAY_MS = 60;
const DESKTOP_QUERY = "(min-width: 1024px)";
const FOCUSABLE = ".site-header a, .site-header button, #menu a";

function setPageInert(inert: boolean): void {
  for (const sel of ["main", ".site-footer", ".skip-link"]) {
    const node = document.querySelector<HTMLElement>(sel);
    if (node) node.inert = inert;
  }
}

export function useMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback(() => {
    const menu = menuRef.current;
    if (!menu) return;
    clearTimeout(hideTimer.current);
    menu.hidden = false;
    document.documentElement.classList.add("menu-open");
    setPageInert(true);
    setOpen(true);
    requestAnimationFrame(() => menu.classList.add("is-open"));
    setTimeout(() => menu.querySelector("a")?.focus(), FOCUS_DELAY_MS);
  }, []);

  const hide = useCallback((restoreFocus: boolean) => {
    const menu = menuRef.current;
    if (!menu || menu.hidden) return;
    menu.classList.remove("is-open");
    document.documentElement.classList.remove("menu-open");
    setPageInert(false);
    setOpen(false);
    hideTimer.current = setTimeout(() => (menu.hidden = true), isReduced() ? 0 : HIDE_DELAY_MS);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide(true);
      if (e.key !== "Tab") return;
      const items = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (n) => n.offsetParent !== null,
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, hide]);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e: MediaQueryListEvent) => e.matches && hide(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [hide]);

  const toggle = useCallback(() => (open ? hide(true) : show()), [open, hide, show]);
  const close = useCallback(() => hide(false), [hide]);

  return { open, toggle, close, menuRef, buttonRef };
}

type MenuProps = { menuRef: RefObject<HTMLDivElement | null>; onNavigate: () => void };

export function Menu({ menuRef, onNavigate }: MenuProps) {
  return (
    <div className="menu" id="menu" ref={menuRef} hidden>
      <div className="wrap menu-inner">
        <ul className="menu-list">
          {NAV.map(({ href, k }) => (
            <li key={href}>
              <T as="a" k={k} fx="scramble" href={href} onClick={onNavigate} />
            </li>
          ))}
        </ul>
        <T as="p" k="hero.sig" className="menu-sig" />
      </div>
    </div>
  );
}
