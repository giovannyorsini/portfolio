import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { SectionHead } from "./SectionHead";

const STEPS: [I18nKey, I18nKey][] = [
  ["p1.t", "p1.d"],
  ["p2.t", "p2.d"],
  ["p3.t", "p3.d"],
];

export function How() {
  return (
    <section className="section how" id="how" aria-labelledby="how-h">
      <div className="wrap grid">
        <SectionHead id="how-h" k="how.h" />
        <ol className="steps" data-reveal="">
          {STEPS.map(([title, desc], i) => (
            <li key={title} className="step">
              <span className="step-n wide" aria-hidden="true">
                {i + 1}
              </span>
              <T as="h3" k={title} fx="scramble" className="cond" />
              <T as="p" k={desc} fx="fade" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
