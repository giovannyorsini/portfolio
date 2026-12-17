"use client";

import { useEffect, useRef } from "react";
import { T } from "@/i18n/T";
import { initMeasureMode } from "./measure-mode";

export function MeasureButton() {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const btn = ref.current;
    const svg = document.querySelector<SVGSVGElement>("svg.mz");
    const cols = svg?.querySelector<SVGGElement>(".mz-cols");
    const items = svg?.querySelector<SVGGElement>(".mz-items");
    const tip = document.querySelector<HTMLElement>(".mz-tip");
    if (!btn || !svg || !cols || !items || !tip) return;
    return initMeasureMode({ btn, svg, cols, items, tip });
  }, []);

  return (
    <>
      <button
        ref={ref}
        className="mz-btn is-new"
        type="button"
        aria-pressed="false"
        aria-keyshortcuts="M"
        aria-describedby="mz-hint"
        hidden
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <rect x="1.8" y="6.2" width="16.4" height="7.6" rx="1.2" />
          <path d="M4.8 6.2v2.6M7.6 6.2v3.8M10.4 6.2v2.6M13.2 6.2v3.8M16 6.2v2.6" />
        </svg>
        <T k="x4.mz.label" />
        <kbd aria-hidden="true">M</kbd>
      </button>
      <T k="x4.mz.hint" className="sr-only" id="mz-hint" />
    </>
  );
}

// React's SVG types omit the global hidden attribute.
const SVG_HIDDEN = { hidden: true };

export function MeasureOverlay() {
  return (
    <>
      <svg className="mz" aria-hidden="true" focusable="false" {...SVG_HIDDEN}>
        <g className="mz-cols" />
        <g className="mz-items" />
      </svg>
      <div className="mz-tip" aria-hidden="true" hidden />
    </>
  );
}
