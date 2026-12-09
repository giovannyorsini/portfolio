import { describe, expect, it } from "vitest";
import { jsonLd, structuredData } from "./structured-data";

type Node = Record<string, unknown>;

describe("structuredData", () => {
  it.each(["en", "pt"] as const)("describes the %s profile page with absolute links", (lang) => {
    const graph = structuredData(lang)["@graph"] as Node[];
    expect(graph.map((n) => n["@type"])).toEqual(["ProfilePage", "Person", "WebSite", "CreativeWork"]);
    const [page, person] = graph;
    expect(page?.inLanguage).toBe(lang === "pt" ? "pt-BR" : "en");
    expect(String(page?.url)).toMatch(lang === "pt" ? /^https?:\/\/[^/]+\/pt-br$/ : /^https?:\/\/[^/]+\/$/);
    expect(page?.mainEntity).toEqual({ "@id": person?.["@id"] });
    expect(String(person?.image)).toMatch(/^https?:\/\/.+\/img\/portrait-819\.jpg$/);
    expect(person?.jobTitle).toBe(
      lang === "pt" ? "Desenvolvedor web full-stack" : "Full-stack web developer",
    );
  });

  it("can't break out of its script tag", () => {
    expect(jsonLd({ a: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});
