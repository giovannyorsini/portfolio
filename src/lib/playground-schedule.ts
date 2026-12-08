const START_MS = 260;
const TOKEN_MS = 34;
const PER_CHAR_MS = 1.5;
const MAX_CHARS_MS = 40;
const END_OF_LINE_MS = 60;
const AFTER_TYPING_MS = 280;
const HOT_STEP_MS = 220;
const AFTER_HOT_MS = 160;
const PART_LEAD_MS = 120;
const PART_STEP_MS = 110;
const SETTLE_MS = 560;

export type TypedToken = { length: number; eol: boolean };

export type Schedule = {
  on: number[];
  typed: number;
  hot: number[];
  preview: number;
  parts: number[];
  finish: number;
};

export function playgroundSchedule(tokens: TypedToken[], links: number): Schedule {
  let t = START_MS;
  const on = tokens.map((tk) => {
    const at = t;
    t += TOKEN_MS + Math.min(MAX_CHARS_MS, tk.length * PER_CHAR_MS) + (tk.eol ? END_OF_LINE_MS : 0);
    return at;
  });
  t += AFTER_TYPING_MS;
  const typed = t;
  const steps = Array.from({ length: links }, (_, j) => j);
  const hot = steps.map((j) => typed + j * HOT_STEP_MS);
  const preview = typed + links * HOT_STEP_MS + AFTER_HOT_MS;
  const parts = steps.map((j) => preview + PART_LEAD_MS + j * PART_STEP_MS);
  const finish = preview + PART_LEAD_MS + links * PART_STEP_MS + SETTLE_MS;
  return { on, typed, hot, preview, parts, finish };
}
