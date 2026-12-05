import { expect, test } from "@playwright/test";

const PT = "pt-BR,pt;q=0.9,en;q=0.8";
const EN = "en-US,en;q=0.9";

test.describe("locale routing", () => {
  test("a Portuguese browser is sent to /pt-br, keeping the query", async ({ request }) => {
    const res = await request.get("/?theme=light", { headers: { "accept-language": PT }, maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toMatch(/\/pt-br\?theme=light$/);
    expect(res.headers()["vary"]).toContain("Accept-Language");
  });

  test("any other browser language stays on / in English", async ({ request }) => {
    for (const header of [EN, "fr-FR,fr;q=0.9", ""]) {
      const res = await request.get("/", { headers: { "accept-language": header }, maxRedirects: 0 });
      expect(res.status(), header).toBe(200);
      expect(await res.text()).toContain('<html lang="en"');
    }
  });

  test("a saved choice beats the browser language", async ({ request }) => {
    const toPt = await request.get("/", {
      headers: { "accept-language": EN, cookie: "go-x-lang=pt" },
      maxRedirects: 0,
    });
    expect(toPt.status()).toBe(307);
    const stayEn = await request.get("/", {
      headers: { "accept-language": PT, cookie: "go-x-lang=en" },
      maxRedirects: 0,
    });
    expect(stayEn.status()).toBe(200);
  });

  test("/en redirects to /", async ({ request }) => {
    const res = await request.get("/en?intro=off", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toMatch(/^(https?:\/\/[^/]+)?\/\?intro=off$/);
  });

  test("/pt-br always serves Portuguese", async ({ request }) => {
    const res = await request.get("/pt-br", {
      headers: { "accept-language": EN, cookie: "go-x-lang=en" },
      maxRedirects: 0,
    });
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<html lang="pt-BR"');
  });
});
