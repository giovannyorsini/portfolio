import { expect, test, type Page } from "@playwright/test";

const theme = (page: Page) => page.locator("html").getAttribute("data-theme");

for (const scheme of ["light", "dark"] as const) {
  test.describe(`OS prefers ${scheme}`, () => {
    test.use({ colorScheme: scheme });

    test("the first paint follows the preference", async ({ page }) => {
      await page.goto("/");
      expect(await theme(page)).toBe(scheme);
      await expect(page.locator("html")).toHaveClass(/\bjs\b/);
    });

    test("?theme beats the preference", async ({ page }) => {
      const other = scheme === "light" ? "dark" : "light";
      await page.goto(`/?theme=${other}`);
      expect(await theme(page)).toBe(other);
    });
  });
}

test("a saved choice beats the OS preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("go-x-theme", "dark"));
  await page.goto("/pt-br");
  expect(await theme(page)).toBe("dark");
});
