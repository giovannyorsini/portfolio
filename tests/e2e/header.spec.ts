import { expect, test } from "@playwright/test";

test.describe("theme toggle", () => {
  test.use({ colorScheme: "dark" });

  test("switches theme, label and theme-color, and remembers the choice", async ({ page }) => {
    await page.goto("/?intro=off");
    const btn = page.locator(".theme-btn");
    await expect(btn).toHaveAttribute("aria-label", "Switch to light theme");
    await btn.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(btn).toHaveAttribute("aria-label", "Switch to dark theme");
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute("content", "#E4E7E5");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("labels follow the route language", async ({ page }) => {
    await page.goto("/pt-br");
    await expect(page.locator(".theme-btn")).toHaveAttribute("aria-label", "Mudar para o tema claro");
  });

  test("follows the OS live only while nothing is saved", async ({ page }) => {
    await page.goto("/");
    // has-smooth is added by the last effect to run, so every listener exists by then.
    await expect(page.locator("html")).toHaveClass(/has-smooth/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.locator(".theme-btn").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForTimeout(800);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens with focus inside, traps Tab and closes with Escape", async ({ page }) => {
    await page.goto("/");
    const btn = page.locator(".menu-btn");
    await expect(btn).toHaveAttribute("aria-label", "Open menu");
    await btn.click();

    await expect(page.locator("#menu")).toHaveClass(/is-open/);
    await expect(page.locator("html")).toHaveClass(/menu-open/);
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(btn).toHaveAttribute("aria-label", "Close menu");
    await expect(page.locator("#menu a").first()).toBeFocused();
    expect(await page.locator("main").evaluate((el: HTMLElement) => el.inert)).toBe(true);

    await page.locator("#menu a").last().focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(".site-header a").first()).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#menu a").last()).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(btn).toBeFocused();
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#menu")).toBeHidden();
    expect(await page.locator("main").evaluate((el: HTMLElement) => el.inert)).toBe(false);
  });

  test("closes when a link is chosen or the viewport reaches desktop width", async ({ page }) => {
    await page.goto("/");
    await page.locator(".menu-btn").click();
    await page.locator("#menu a").first().click();
    await expect(page.locator("#menu")).toBeHidden();

    await page.locator(".menu-btn").click();
    await expect(page.locator("#menu")).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("html")).not.toHaveClass(/menu-open/);
  });

  test("every header control is at least 44 px tall", async ({ page }) => {
    await page.goto("/");
    for (const el of await page.locator(".site-header a, .site-header button").all()) {
      if (!(await el.isVisible())) continue;
      expect((await el.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });
});
