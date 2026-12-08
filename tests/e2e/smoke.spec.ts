import { expect, test } from "@playwright/test";

test("both locale pages are served with the right language", async ({ page }) => {
  for (const [path, lang] of [
    ["/", "en"],
    ["/pt-br", "pt-BR"],
  ] as const) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  }
});

test("every icon and photo loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("img")).toHaveCount(23);
  const broken = await page.evaluate(async () => {
    const images = Array.from(document.images);
    images.forEach((img) => (img.loading = "eager"));
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
    return images.filter((img) => img.naturalWidth === 0).map((img) => img.src);
  });
  expect(broken).toEqual([]);
});
