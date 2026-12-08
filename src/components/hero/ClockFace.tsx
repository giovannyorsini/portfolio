import type { I18nKey } from "@/i18n/messages";
import { TICKS } from "@/lib/clock";
import { T } from "@/i18n/T";

type Props = { id: string; label: I18nKey; city?: string; hidden?: boolean };

export function ClockFace({ id, label, city, hidden }: Props) {
  return (
    <div className="clock" id={id} hidden={hidden}>
      <svg className="dial" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <circle className="dial-face" cx="24" cy="24" r="22" />
        <path className="dial-ticks" d={TICKS} />
        <line className="dial-h" x1="24" y1="24" x2="24" y2="13" />
        <line className="dial-m" x1="24" y1="24" x2="24" y2="8" />
        <line className="dial-s" x1="24" y1="28" x2="24" y2="6" />
        <circle className="dial-c" cx="24" cy="24" r="1.8" />
      </svg>
      <div className="clk-txt">
        <T as="p" k={label} className="clk-l" />
        <p className="clk-t wide">
          <time className="clk-time" />
        </p>
        <p className="clk-c">{city}</p>
      </div>
    </div>
  );
}
