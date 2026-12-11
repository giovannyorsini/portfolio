import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the page reads in English with the nav visible and the toggles hidden", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass("no-js");
    await expect(page.locator("h1")).toHaveText("Full-stack developer. I measure twice, build once.");
    await expect(page.locator(".nav")).toBeVisible();
    for (const sel of [".lang", ".theme-btn", ".menu-btn", ".pg-tabs", ".pg-replay", ".mz-btn"]) {
      await expect(page.locator(sel)).toBeHidden();
    }
    await expect(page.locator("#work .sec-h")).toBeVisible();
    await expect(page.locator(".contact-form")).toBeHidden();
    await expect(page.locator('.mail-line a[href="mailto:contact@giovannyorsini.dev"]')).toBeVisible();
  });

  test("the card shows only Brasília's zone, with no empty clock", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#pg-prev .pc")).toBeVisible();
    await expect(page.locator("#clk-me .clk-c")).toHaveText("Brasília, GMT−3");
    await expect(page.locator("#clk-me .dial")).toBeHidden();
    await expect(page.locator("#clk-me .clk-t")).toBeHidden();
    await expect(page.locator("#clk-you")).toBeHidden();
    await expect(page.locator(".ct-time")).toBeHidden();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("everything rests in its final state", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".pg-state")).toHaveAttribute("data-s", "done");
    await expect(page.locator("[data-reveal]:not(.is-in)")).toHaveCount(0);
    await expect(page.locator(".dial-s").first()).toBeHidden();
    await expect(page.locator(".cp-desk")).toHaveCSS("transform", "none");
    await expect(page.locator(".channel")).toHaveClass(/is-landed/);
    await expect(page.locator(".mz-btn")).toHaveCSS("opacity", "1");
  });
});
