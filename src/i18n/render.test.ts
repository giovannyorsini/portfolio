import { describe, expect, it } from "vitest";
import pairs from "./__fixtures__/rendered.json";
import { MESSAGES, t } from "./messages";
import { parse, plain, renderHTML } from "./render";

describe("renderHTML", () => {
  it("renders the reference copy exactly as the reference build did", () => {
    for (const [key, { en, pt }] of Object.entries(pairs)) {
      expect(renderHTML(en[0] ?? ""), `${key} en`).toBe(en[1]);
      expect(renderHTML(pt[0] ?? ""), `${key} pt`).toBe(pt[1]);
    }
  });

  it("renders every current string without leftover markers", () => {
    for (const [key, entry] of Object.entries(MESSAGES)) {
      for (const text of [entry.en, entry.pt]) expect(renderHTML(text), key).not.toMatch(/\*/);
    }
  });

  it("marks words in another language, also inside emphasis", () => {
    expect(renderHTML("Degree ([[pt-BR:Tecnólogo]]), UNIP.")).toBe(
      'Degree (<span lang="pt-BR">Tecnólogo</span>), UNIP.',
    );
    expect(renderHTML("*[[pt-BR:Bossa Nova]] nights*")).toBe(
      '<em><span lang="pt-BR">Bossa Nova</span></em><em> nights</em>',
    );
    expect(plain("A [[pt-BR:Tecnólogo]] *degree*")).toBe("A Tecnólogo degree");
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
