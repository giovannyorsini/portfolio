import type { I18nKey } from "@/i18n/messages";

type TokenClass = "kw" | "fn" | "tag" | "at" | "str" | "p";

export type Token = { ws: string } | { cls: TokenClass; text: string } | { cls: "str"; key: I18nKey };

const ws = (s: string): Token => ({ ws: s });
const tk = (cls: TokenClass, text: string): Token => ({ cls, text });
const msg = (key: I18nKey): Token => ({ cls: "str", key });

export const CODE: Token[][] = [
  [tk("kw", "export"), ws(" "), tk("kw", "function"), ws(" "), tk("fn", "Giovanny"), tk("p", "() {")],
  [ws("  "), tk("kw", "return"), ws(" "), tk("p", "(")],
  [ws("    "), tk("p", "<"), tk("tag", "ProfileCard")],
  [ws("      "), tk("at", "role"), tk("p", "="), msg("x4.card.role")],
  [
    ws("      "),
    tk("at", "stack"),
    tk("p", "={["),
    tk("str", '"React"'),
    tk("p", ", "),
    tk("str", '"TypeScript"'),
    tk("p", ", "),
    tk("str", '"Node.js"'),
    tk("p", "]}"),
  ],
  [ws("      "), tk("at", "status"), tk("p", "="), msg("x4.card.status")],
  [ws("      "), tk("at", "timeZone"), tk("p", "="), tk("str", '"America/Sao_Paulo"')],
  [ws("    "), tk("p", "/>")],
  [ws("  "), tk("p", ");")],
  [tk("p", "}")],
];

export type CardPart = "id" | "role" | "stack" | "status" | "tz";

export const LINKS: [line: number, part: CardPart][] = [
  [2, "id"],
  [3, "role"],
  [4, "stack"],
  [5, "status"],
  [6, "tz"],
];

export const quote = (s: string) => `"${s}"`;
