import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { ProjectPreview } from "./ProjectPreview";
import { SectionHead } from "./SectionHead";

const FOCUS: I18nKey[] = ["work.f1", "work.f2", "work.f3", "work.f4"];
export const NEBULA_URL = "https://autoestetica-ui.netlify.app";

export function Work() {
  return (
    <section className="section work" id="work" aria-labelledby="work-h">
      <div className="wrap grid">
        <SectionHead id="work-h" k="work.h" />
        <article className="work-panel" data-reveal="">
          <div className="work-art">
            <ProjectPreview />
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
            <a className="btn btn-ghost work-link" href={NEBULA_URL} target="_blank" rel="noopener">
              <T k="work.link" fx="fade" />
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M5 11 11 5M6 5h5v5" />
              </svg>
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
