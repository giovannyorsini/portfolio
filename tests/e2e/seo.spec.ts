import { expect, test } from "@playwright/test";

for (const [path, lang, canonical, title, desc] of [
  ["/", "en", "/", "Giovanny Orsini · Full-stack developer", /^Giovanny Orsini, full-stack web developer/],
  [
    "/pt-br",
    "pt-BR",
    "/pt-br",
    "Giovanny Orsini · Desenvolvedor full-stack",
    /^Giovanny Orsini, desenvolvedor web/,
  ],
] as const) {
  test(`${path} carries its own title, description, canonical and hreflang tags`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", desc);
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
