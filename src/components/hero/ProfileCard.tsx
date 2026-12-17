"use client";

import { Picture } from "@/components/media/Picture";
import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { ClockFace } from "./ClockFace";

export function ProfileCard() {
  const { lang } = useLang();
  return (
    <div className="pc">
      <header className="pc-id" data-part="id">
        <div className="pc-av">
          {/* The name beside it already describes the photo, so alt stays empty. */}
          <Picture name="portrait-square" sizes="56px" alt="" loading="eager" />
        </div>
        <div>
          <p className="pc-name">Giovanny Orsini</p>
          <T as="p" k="x4.card.role" fx="fade" className="pc-role" data-part="role" />
        </div>
      </header>
      <ul className="pc-chips" data-part="stack" aria-label="Stack">
        <li>React</li>
        <li>TypeScript</li>
        <li>Node.js</li>
      </ul>
      <T as="p" k="x4.card.status" fx="fade" className="pc-status" data-part="status" />
      <div className="pc-clocks" data-part="tz" role="group" aria-label={t("x4.clk.label", lang)}>
        <ClockFace id="clk-me" label="x4.clk.mine" city="Brasília, GMT−3" />
        <ClockFace id="clk-you" label="x4.clk.yours" hidden />
        <p className="clk-diff" hidden />
      </div>
    </div>
  );
}
