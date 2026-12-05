import { expect, test } from "@playwright/test";

for (const [path, lang, canonical] of [
  ["/", "en", "/"],
  ["/pt-br", "pt-BR", "/pt-br"],
] as const) {
  test(`${path} carries canonical, hreflang and theme-color tags`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    const href = (sel: string) => page.locator(sel).getAttribute("href");
    expect(new URL((await href('link[rel="canonical"]')) ?? "").pathname).toBe(canonical);
    expect(new URL((await href('link[hreflang="en"]')) ?? "").pathname).toBe("/");
    expect(new URL((await href('link[hreflang="pt-BR"]')) ?? "").pathname).toBe("/pt-br");
    expect(new URL((await href('link[hreflang="x-default"]')) ?? "").pathname).toBe("/");
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Giovanny Orsini/);
  });
}

test("sitemap and robots list both locales", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/pt-br</loc>");
  expect(sitemap).toContain('hreflang="pt-BR"');
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
});
