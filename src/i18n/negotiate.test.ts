import { describe, expect, it } from "vitest";
import { negotiateLang, savedLang } from "./negotiate";

describe("negotiateLang", () => {
  it.each([
    ["pt-BR", "pt"],
    ["pt-PT", "pt"],
    ["pt", "pt"],
    ["pt-BR,pt;q=0.9,en-US;q=0.8", "pt"],
    ["en-US,pt-BR;q=0.9", "en"],
    ["en-US,pt;q=0.9", "en"],
    ["fr,pt;q=0.8", "en"],
    ["fr;q=0.5,pt-BR;q=0.7", "pt"],
    ["*,pt;q=0.5", "pt"],
    ["en;q=0,pt;q=0.1", "pt"],
    ["", "en"],
    ["%%%;;q=abc", "en"],
  ])("%s gives %s", (header, expected) => {
    expect(negotiateLang(header)).toBe(expected);
  });

  it("falls back to English without a header", () => {
    expect(negotiateLang(null)).toBe("en");
    expect(negotiateLang(undefined)).toBe("en");
  });
});

describe("savedLang", () => {
  it("accepts only the two languages", () => {
    expect(savedLang("pt")).toBe("pt");
    expect(savedLang("en")).toBe("en");
    expect(savedLang("pt-br")).toBeNull();
    expect(savedLang(undefined)).toBeNull();
  });
});
