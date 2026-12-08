"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useInitialLang, useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { on } from "@/motion/bus";
import { isReduced } from "@/motion/reduced";
import { requestPaint } from "@/motion/scroll";
import { CodeView } from "./CodeView";
import { ProfileCard } from "./ProfileCard";
import { createSequence, type Sequence } from "./sequence";

export type Tab = "code" | "prev";

const HEIGHT_MS = 520;
const START_DELAY_MS = 420;
const AFTER_SCRAMBLE_MS = 1100;
const TAB_KEYS = ["ArrowLeft", "ArrowRight", "Home", "End"];

export function Playground() {
  const { lang } = useLang();
  const initialLang = useInitialLang();
  const [tab, setTab] = useState<Tab>("prev");
  const pgRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<Sequence | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const codeTabRef = useRef<HTMLButtonElement>(null);
  const prevTabRef = useRef<HTMLButtonElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const codePanelRef = useRef<HTMLDivElement>(null);
  const prevPanelRef = useRef<HTMLDivElement>(null);
  const heightTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const moveTabInd = useCallback(() => {
    const ind = indRef.current;
    const codeTab = codeTabRef.current;
    const selected = codeTab?.getAttribute("aria-selected") === "true" ? codeTab : prevTabRef.current;
    if (!ind || !selected) return;
    ind.style.width = `${selected.offsetWidth}px`;
    ind.style.transform = `translateX(${selected.offsetLeft}px)`;
  }, []);

  const select = useCallback(
    (which: Tab, animate: boolean) => {
      const body = bodyRef.current;
      const codePanel = codePanelRef.current;
      const prevPanel = prevPanelRef.current;
      if (!body || !codePanel || !prevPanel) return;
      const toCode = which === "code";
      if (toCode === !codePanel.hidden) {
        moveTabInd();
        return;
      }
      const from = body.offsetHeight;
      flushSync(() => setTab(which));
      moveTabInd();
      if (!animate || isReduced()) {
        body.style.height = "";
        return;
      }
      const shown = toCode ? codePanel : prevPanel;
      shown.classList.remove("pg-enter");
      void shown.offsetWidth;
      shown.classList.add("pg-enter");
      const to = body.scrollHeight;
      body.style.height = `${from}px`;
      void body.offsetHeight;
      body.style.height = `${to}px`;
      clearTimeout(heightTimer.current);
      heightTimer.current = setTimeout(() => {
        body.style.height = "";
        requestPaint();
      }, HEIGHT_MS);
    },
    [moveTabInd],
  );

  useEffect(() => {
    const pg = pgRef.current;
    if (!pg) return;
    const sequence = createSequence(pg, select);
    sequenceRef.current = sequence;
    let startTimer: ReturnType<typeof setTimeout> | undefined;
    const skip = () => isReduced() || new URLSearchParams(location.search).get("intro") === "off";
    const stops = [
      on("ready", () => {
        if (skip()) sequence.finish("prev");
        else startTimer = setTimeout(sequence.play, START_DELAY_MS);
      }),
      on("lang", sequence.relabel),
    ];
    return () => {
      clearTimeout(startTimer);
      sequence.stop();
      stops.forEach((stop) => stop());
    };
  }, [select]);

  const choose = (which: Tab) => {
    const sequence = sequenceRef.current;
    if (sequence?.isRunning()) sequence.finish(which);
    else select(which, true);
  };

  const replay = () => {
    if (isReduced()) select("code", false);
    else sequenceRef.current?.play();
  };

  useEffect(() => {
    let langTimer: ReturnType<typeof setTimeout> | undefined;
    const stops = [
      on("ready", moveTabInd),
      on("layout", moveTabInd),
      on("lang", () => {
        clearTimeout(langTimer);
        langTimer = setTimeout(moveTabInd, AFTER_SCRAMBLE_MS);
      }),
    ];
    return () => {
      clearTimeout(langTimer);
      stops.forEach((stop) => stop());
    };
  }, [moveTabInd]);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!TAB_KEYS.includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? codeTabRef.current
        : e.key === "End"
          ? prevTabRef.current
          : document.activeElement === codeTabRef.current
            ? prevTabRef.current
            : codeTabRef.current;
    next?.focus();
    next?.click();
  };

  const label = t("x4.pg.label", lang);
  return (
    <div ref={pgRef} className="pg" id="pg" role="region" aria-label={label}>
      <div className="pg-bar">
        <div className="pg-tabs" role="tablist" aria-label={label} onKeyDown={onTabKey}>
          <T
            as="button"
            ref={codeTabRef}
            k="x4.pg.code"
            className="pg-tab"
            type="button"
            role="tab"
            id="pg-t-code"
            aria-controls="pg-code"
            aria-selected={tab === "code"}
            tabIndex={tab === "code" ? 0 : -1}
            onClick={() => choose("code")}
          />
          <T
            as="button"
            ref={prevTabRef}
            k="x4.pg.preview"
            className="pg-tab"
            type="button"
            role="tab"
            id="pg-t-prev"
            aria-controls="pg-prev"
            aria-selected={tab === "prev"}
            tabIndex={tab === "prev" ? 0 : -1}
            onClick={() => choose("prev")}
          />
          <span ref={indRef} className="pg-tab-ind" aria-hidden="true" />
        </div>
        <span className="pg-file" aria-hidden="true">
          Giovanny.tsx
        </span>
        <span className="pg-state" data-s="done" aria-hidden="true">
          <i />
          <span className="pg-state-t" dangerouslySetInnerHTML={{ __html: t("x4.pg.done", initialLang) }} />
        </span>
        <button className="pg-replay" type="button" aria-label={t("x4.pg.replay", lang)} onClick={replay}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M2.8 8.6a5.2 5.2 0 1 0 1.6-4.4" />
            <path d="M4.2 1.6v2.8H7" />
          </svg>
        </button>
      </div>
      <div className="pg-body" ref={bodyRef}>
        <div
          ref={codePanelRef}
          className="pg-panel pg-code"
          id="pg-code"
          role="tabpanel"
          aria-labelledby="pg-t-code"
          hidden={tab !== "code"}
        >
          <CodeView />
        </div>
        <div
          ref={prevPanelRef}
          className="pg-panel pg-prev"
          id="pg-prev"
          role="tabpanel"
          aria-labelledby="pg-t-prev"
          hidden={tab !== "prev"}
        >
          <ProfileCard />
        </div>
      </div>
    </div>
  );
}
