import { T } from "@/i18n/T";
import type { I18nKey } from "@/i18n/messages";

export function SectionHead({ id, k }: { id: string; k: I18nKey }) {
  return (
    <div className="sec-head" data-reveal="">
      <T as="h2" k={k} fx="scramble" className="sec-h cond" id={id} />
    </div>
  );
}
