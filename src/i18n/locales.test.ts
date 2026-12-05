import { describe, expect, it } from "vitest";
import { isRouteLocale, langOf, pathOf } from "./locales";

describe("locales", () => {
  it("accepts only the two route segments", () => {
    expect(isRouteLocale("en")).toBe(true);
    expect(isRouteLocale("pt-br")).toBe(true);
    expect(isRouteLocale("pt")).toBe(false);
    expect(isRouteLocale("fr")).toBe(false);
  });

  it("maps segments to languages and back", () => {
    expect(langOf("pt-br")).toBe("pt");
    expect(langOf("en")).toBe("en");
    expect(pathOf("pt")).toBe("/pt-br");
    expect(pathOf("en")).toBe("/");
  });
});
