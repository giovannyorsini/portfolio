import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { ConceptArtboard } from "./ConceptArtboard";
import { SectionHead } from "./SectionHead";

const FOCUS: I18nKey[] = ["work.f1", "work.f2", "work.f3", "work.f4"];

export function Work() {
  return (
    <section className="section work" id="work" aria-labelledby="work-h">
      <div className="wrap grid">
        <SectionHead id="work-h" k="work.h" />
        <article className="work-panel" data-reveal="">
          <div className="work-art">
            <ConceptArtboard />
          </div>
          <div className="work-info">
            <T as="p" k="work.status" fx="scramble" className="status" />
            <T as="h3" k="work.title" fx="scramble" className="work-t cond" />
            <T as="p" k="work.desc" fx="fade" className="work-desc" />
            <T as="h4" k="work.focus" fx="scramble" className="focus-h" />
            <ul className="focus">
              {FOCUS.map((k) => (
                <T key={k} as="li" k={k} fx="fade" />
              ))}
            </ul>
            <T as="p" k="work.case" fx="fade" className="case" />
          </div>
        </article>
      </div>
    </section>
  );
}
