import { expect, test } from "@playwright/test";

test("the favicon and app icons are served and linked", async ({ page, request }) => {
  const ico = await request.get("/favicon.ico");
  expect(ico.status()).toBe(200);
  await page.goto("/?intro=off");
  for (const rel of ["icon", "apple-touch-icon"]) {
    const links = page.locator(`link[rel="${rel}"]`);
    expect(await links.count(), rel).toBeGreaterThan(0);
    for (const href of await links.evaluateAll((els) => els.map((el) => (el as HTMLLinkElement).href))) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  }
});

for (const [path, lang] of [
  ["/", "en"],
  ["/pt-br", "pt"],
] as const) {
  test(`${path} shares its own 1200 × 630 preview`, async ({ page, request }) => {
    await page.goto(path);
    const meta = (p: string) => page.locator(`meta[property="${p}"], meta[name="${p}"]`).first();
    const image = await meta("og:image").getAttribute("content");
    expect(new URL(image ?? "").pathname).toBe(`/og/og-${lang}.png`);
    await expect(meta("og:image:width")).toHaveAttribute("content", "1200");
    await expect(meta("og:image:height")).toHaveAttribute("content", "630");
    await expect(meta("og:image:alt")).toHaveAttribute("content", /Giovanny Orsini/);
    await expect(meta("twitter:card")).toHaveAttribute("content", "summary_large_image");
    const res = await request.get(new URL(image ?? "").pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  });
}
