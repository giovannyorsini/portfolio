"use client";

import { useEffect, useRef } from "react";
import { channelGeometry, channelProgress, hangerPath, hangerYs } from "@/lib/channel";
import { on } from "@/motion/bus";
import { isReduced } from "@/motion/reduced";

const LANDED_BELOW = 0.98;
const AFTER_LANG_MS = 700;

function restingTop(el: Element, stop: Element): number {
  let y = el.getBoundingClientRect().top;
  for (let n: Element | null = el; n && n !== stop; n = n.parentElement) {
    const transform = getComputedStyle(n).transform;
    if (transform && transform !== "none") y -= new DOMMatrixReadOnly(transform).m42;
  }
  return y;
}

export function Channel() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const main = svg?.parentElement;
    const dry = svg?.querySelector<SVGPathElement>(".ch-dry");
    const wet = svg?.querySelector<SVGPathElement>(".ch-wet");
    const drop = svg?.querySelector<SVGCircleElement>(".ch-drop");
    const ring = svg?.querySelector<SVGCircleElement>(".ch-ring");
    const hangers = svg?.querySelector<SVGGElement>(".ch-hangers");
    if (!svg || !main || !dry || !wet || !drop || !ring || !hangers) return;

    let len = 0;
    let startY = 0;
    let endY = 0;
    let landed = false;
    let hangerEls: SVGPathElement[] = [];

    const frame = () => {
      if (!len) return;
      const p = channelProgress({
        scrollY: window.scrollY,
        vh: window.innerHeight,
        mainTop: main.getBoundingClientRect().top + window.scrollY,
        scrollHeight: document.documentElement.scrollHeight,
        startY,
        endY,
        reduced: isReduced(),
      });
      const at = p * len;
      const pt = wet.getPointAtLength(Math.max(0, at));
      wet.style.strokeDashoffset = String(len - at);
      drop.setAttribute("cx", pt.x.toFixed(1));
      drop.setAttribute("cy", pt.y.toFixed(1));
      drop.style.opacity = p <= 0 ? "0" : "1";
      for (const hg of hangerEls) {
        const hit = pt.y >= Number(hg.dataset.y) - 1 || p >= 1;
        if (hit !== hg.classList.contains("is-hit")) hg.classList.toggle("is-hit", hit);
      }
      if (p >= 1 && !landed) {
        landed = true;
        svg.classList.remove("is-landed");
        void svg.getBoundingClientRect();
        svg.classList.add("is-landed");
      }
      if (p < LANDED_BELOW) landed = false;
    };

    const layout = () => {
      const work = document.querySelector("#work .wrap");
      const workSection = document.getElementById("work");
      const cta = document.querySelector(".contact-cta");
      if (!work || !workSection || !cta) return;
      const mb = main.getBoundingClientRect();
      const rel = (el: Element) => el.getBoundingClientRect().top - mb.top;
      const c = cta.getBoundingClientRect();
      const g = channelGeometry({
        wrapLeft: work.getBoundingClientRect().left - mb.left,
        workTop: rel(workSection),
        cta: { left: c.left - mb.left, top: restingTop(cta, main) - mb.top, height: c.height },
      });
      dry.setAttribute("d", g.d);
      wet.setAttribute("d", g.d);
      len = wet.getTotalLength();
      wet.style.strokeDasharray = `${len} ${len}`;
      startY = g.startY;
      endY = g.endY;
      const tops = Array.from(main.querySelectorAll(":scope > section.section"), rel);
      hangers.innerHTML = hangerYs(tops, g)
        .map((y) => `<path class="ch-hanger" data-y="${y}" d="${hangerPath(g.x0, y)}"/>`)
        .join("");
      hangerEls = Array.from(hangers.querySelectorAll<SVGPathElement>(".ch-hanger"));
      ring.setAttribute("cx", String(g.xEnd));
      ring.setAttribute("cy", String(g.endY));
      frame();
    };

    let langTimer: ReturnType<typeof setTimeout> | undefined;
    const stops = [
      on("ready", layout),
      on("layout", layout),
      on("frame", frame),
      on("motion", frame),
      on("lang", () => {
        clearTimeout(langTimer);
        langTimer = setTimeout(layout, AFTER_LANG_MS);
      }),
    ];
    return () => {
      clearTimeout(langTimer);
      stops.forEach((stop) => stop());
    };
  }, []);

  return (
    <svg ref={svgRef} className="channel" aria-hidden="true" focusable="false">
      <path className="ch-dry" d="" />
      <path className="ch-wet" d="" />
      <g className="ch-hangers" />
      <circle className="ch-ring" r="10" cx="-40" cy="-40" />
      <circle className="ch-drop" r="4" cx="-40" cy="-40" />
    </svg>
  );
}
