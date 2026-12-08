import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";
import { Portrait } from "./Portrait";
import { SectionHead } from "./SectionHead";

type Role = { title: I18nKey; desc: I18nKey; it: boolean; now?: boolean };

const ROAD: Role[] = [
  { title: "l3.t", desc: "l3.d", it: true, now: true },
  { title: "l4.t", desc: "l4.d", it: true },
  { title: "l2.t", desc: "l2.d", it: false },
  { title: "l1.t", desc: "l1.d", it: false },
];

export function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-h">
      <div className="wrap grid">
        <SectionHead id="about-h" k="about.h" />
        <div className="about-body" data-reveal="">
          <T as="p" k="about.p1" fx="fade" />
          <T as="p" k="about.p2" fx="fade" className="muted" />
          <T as="p" k="x4.wink" fx="fade" className="wink" />
        </div>
        <Portrait />
        <div className="ledger" data-reveal="">
          <T as="h3" k="about.ledger" fx="scramble" className="ledger-h" />
          <ul className="ledger-list">
            {ROAD.map((role) => (
              <li key={role.title} className={role.it ? "ledger-row is-it" : "ledger-row"}>
                <div className="ledger-head">
                  {role.now && <T k="x4.now" className="tag-now" />}
                  <T as="h4" k={role.title} fx="scramble" className="ledger-t cond" />
                </div>
                <T as="p" k={role.desc} fx="fade" className="ledger-d" />
              </li>
            ))}
          </ul>
          <p className="edu">
            <T as="b" k="edu.t" fx="fade" />
            <T k="edu.d" fx="fade" />
          </p>
        </div>
      </div>
    </section>
  );
}
