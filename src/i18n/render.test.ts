import { describe, expect, it } from "vitest";
import rendered from "./__fixtures__/rendered.json";
import { isI18nKey, message, t } from "./messages";
import { parse, plain, renderHTML } from "./render";

describe("renderHTML", () => {
  it("matches the reference build for every key in both languages", () => {
    for (const [key, expected] of Object.entries(rendered)) {
      expect(isI18nKey(key), key).toBe(true);
      if (!isI18nKey(key)) continue;
      expect(renderHTML(message(key, "en")), `${key} en`).toBe(expected.en);
      expect(renderHTML(message(key, "pt")), `${key} pt`).toBe(expected.pt);
    }
  });

  it("escapes markup and keeps diacritics", () => {
    expect(renderHTML("a <b> & *c*")).toBe("a &lt;b&gt; &amp; <em>c</em>");
    expect(renderHTML("Além do código")).toBe("Além do código");
  });
});

describe("parse and plain", () => {
  it("splits lines and emphasis", () => {
    expect(parse("one\n*two* three")).toEqual([
      [{ em: false, text: "one" }],
      [
        { em: true, text: "two" },
        { em: false, text: " three" },
      ],
    ]);
  });

  it("flattens markers for attributes", () => {
    expect(plain("Full-stack developer.\nI measure twice, *build once*.")).toBe(
      "Full-stack developer. I measure twice, build once.",
    );
    expect(t("x4.h1", "pt")).toBe("Desenvolvedor full-stack. Meço duas vezes, construo uma só.");
  });
});
