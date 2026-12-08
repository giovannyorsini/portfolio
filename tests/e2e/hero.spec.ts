import { expect, test } from "@playwright/test";

test("the hero plays its entrance once the page is ready", async ({ page }) => {
  await page.goto("/?intro=off");
  await expect(page.locator(".hero")).toHaveClass(/is-on/);
  await expect(page.locator(".hero-pg")).toHaveCSS("opacity", "1");
});

test("the playground is a keyboard-operable tablist", async ({ page }) => {
  await page.goto("/?intro=off");
  const code = page.locator("#pg-t-code");
  const prev = page.locator("#pg-t-prev");
  await expect(page.locator(".hero")).toHaveClass(/is-on/);

  await expect(prev).toHaveAttribute("aria-selected", "true");
  await expect(prev).toHaveAttribute("tabindex", "0");
  await expect(code).toHaveAttribute("tabindex", "-1");
  await expect(page.locator("#pg-code")).toBeHidden();

  await code.click();
  await expect(code).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#pg-code")).toBeVisible();
  await expect(page.locator("#pg-prev")).toBeHidden();
  await expect(page.locator("#pg-code .cl")).toHaveCount(10);

  await code.focus();
  await page.keyboard.press("ArrowRight");
  await expect(prev).toBeFocused();
  await expect(prev).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(code).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(prev).toHaveAttribute("aria-selected", "true");
});

test("the tab indicator sits under the selected tab", async ({ page }) => {
  await page.goto("/?intro=off");
  await expect(page.locator(".hero")).toHaveClass(/is-on/);
  await page.locator("#pg-t-code").click();
  const ind = page.locator(".pg-tab-ind");
  await expect
    .poll(async () => {
      const [tab, bar] = await Promise.all([page.locator("#pg-t-code").boundingBox(), ind.boundingBox()]);
      return Math.round(
        Math.abs((tab?.x ?? 0) - (bar?.x ?? 0)) + Math.abs((tab?.width ?? 0) - (bar?.width ?? 0)),
      );
    })
    .toBeLessThanOrEqual(1);
});
