import { expect, test } from "@playwright/test";

test.describe("language switch", () => {
  test.use({ locale: "en-US" });

  test("EN to PT decodes in place, updates the URL, labels and live region", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("/?theme=dark");
    const pt = page.locator('.lang-btn[data-lang="pt"]');
    const footerLine = page.locator(".footer-line");
    await footerLine.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));

    await page.evaluate(() => {
      const w = window as unknown as { sawScramble: boolean };
      w.sawScramble = false;
      new MutationObserver(() => {
        if (document.querySelector('.nav-list a[href="#work"] .sx')) w.sawScramble = true;
      }).observe(document.body, { subtree: true, childList: true });
    });
    await pt.click();
    await expect(page).toHaveURL(/\/pt-br\?theme=dark$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(pt).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => (window as unknown as { sawScramble: boolean }).sawScramble)).toBe(true);

    await expect(page.locator('.nav-list a[href="#work"]')).toHaveText("Projeto");
    await expect(page.locator('.nav-list a[href="#beyond"]')).toHaveText("Além do código");
    await expect(footerLine).toHaveText("Ainda curioso. Ainda construindo.");
    await expect(page.locator(".theme-btn")).toHaveAttribute("aria-label", "Mudar para o tema claro");
    await expect(page.locator(".menu-btn")).toHaveAttribute("aria-label", "Abrir menu");
    await expect(page.locator("#live-region")).toHaveText("Idioma: português");
    await expect(page.locator(".sx")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("the choice is saved and beats the browser language on the next visit", async ({ page }) => {
    await page.goto("/");
    await page.locator('.lang-btn[data-lang="pt"]').click();
    await expect(page).toHaveURL(/\/pt-br$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt-br$/);

    await page.locator('.lang-btn[data-lang="en"]').click();
    await expect(page).toHaveURL(/\/$/);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('.nav-list a[href="#work"]')).toHaveText("Project");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("swaps text instantly", async ({ page }) => {
    await page.goto("/");
    await page.locator('.lang-btn[data-lang="pt"]').click();
    await expect(page.locator('.nav-list a[href="#work"]')).toHaveText("Projeto", { timeout: 100 });
    await expect(page.locator(".sx")).toHaveCount(0);
  });
});
