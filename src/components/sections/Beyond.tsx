import type { ReactNode } from "react";
import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { Photo } from "./Photo";
import { SectionHead } from "./SectionHead";

const SPOKEN: { code: string; level: I18nKey; now?: boolean }[] = [
  { code: "PT", level: "b4.l1" },
  { code: "EN", level: "b4.l2" },
  { code: "FR", level: "b4.l3", now: true },
];

function Interest({ art, title, desc }: { art: ReactNode; title: I18nKey; desc: I18nKey }) {
  return (
    <article className="interest">
      {art}
      <T as="h3" k={title} fx="scramble" className="cond" />
      <T as="p" k={desc} fx="fade" />
    </article>
  );
}

const LanguagesCard = (
  <div className="langs" aria-hidden="true">
    {SPOKEN.map(({ code, level, now }) => (
      <div key={code} className={now ? "lang-row lang-row--now" : "lang-row"}>
        <span className="lang-code">{code}</span>
        <span className="lang-bar" />
        <T k={level} className="lang-lvl" />
      </div>
    ))}
  </div>
);

export function Beyond() {
  return (
    <section className="section beyond" id="beyond" aria-labelledby="beyond-h">
      <div className="wrap grid">
        <SectionHead id="beyond-h" k="beyond.h" />
        <div className="interests" data-reveal="">
          <Interest
            art={<Photo id="f151468909" width={1280} height={719} alt="b1.alt" />}
            title="b1.t"
            desc="b1.d"
          />
          <Interest
            art={<Photo id="f56012979" width={1280} height={962} alt="b2.alt" />}
            title="b2.t"
            desc="b2.d"
          />
          <Interest
            art={<Photo id="f26017472" width={1280} height={853} alt="b3.alt" />}
            title="b3.t"
            desc="b3.d"
          />
          <Interest art={LanguagesCard} title="b4.t" desc="b4.d" />
        </div>
        <div className="hw" data-reveal="">
          <T as="h3" k="b5.t" fx="scramble" className="cond" />
          <T as="p" k="b5.d" fx="fade" />
        </div>
      </div>
    </section>
  );
}
