import { expect, test } from "@playwright/test";

test("both locale pages are served with the right language", async ({ page }) => {
  for (const [path, lang] of [
    ["/en", "en"],
    ["/pt-br", "pt-BR"],
  ] as const) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  }
});
