import { describe, expect, it } from "vitest";
import { CODE, LINKS, quote } from "@/components/hero/code";
import type { Lang } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import fixture from "./__fixtures__/playground-schedule.json";
import { playgroundSchedule, type TypedToken } from "./playground-schedule";

function typedTokens(lang: Lang): TypedToken[] {
  return CODE.flatMap((line) => {
    const real = line.filter((token) => !("ws" in token));
    return real.map((token, i) => ({
      length: "key" in token ? quote(t(token.key, lang)).length : "text" in token ? token.text.length : 0,
      eol: i === real.length - 1,
    }));
  });
}

describe("playgroundSchedule", () => {
  it.each(["en", "pt"] as const)("matches the reference timings in %s", (lang) => {
    const tokens = typedTokens(lang);
    expect(tokens).toHaveLength(28);
    expect(playgroundSchedule(tokens, LINKS.length)).toEqual(fixture[lang]);
  });
});
