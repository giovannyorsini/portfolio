import { expect, test } from "@playwright/test";

test("the project shows the live Nébula site and links to it", async ({ page }) => {
  await page.goto("/?intro=off");
  const work = page.locator("#work");
  await expect(work.locator(".work-t")).toHaveText("Nébula Detail Studio");
  const link = work.locator(".work-link");
  await expect(link).toHaveAttribute("href", "https://autoestetica-ui.netlify.app");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(link).toHaveText("See the live site");

  const desk = work.locator(".cp-desk img");
  await expect(desk).toHaveAttribute("alt", /^The Nébula Detail Studio website/);
  await expect(desk).toHaveAttribute("src", "/img/nebula-desktop-en-1440.jpg");
  await expect(work.locator(".cp-phone img")).toHaveAttribute("alt", "");
});

test("the screenshots follow a language switch without a reload", async ({ page }) => {
  await page.goto("/?intro=off");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.locator('.lang-btn[data-lang="pt"]').click();
  await expect(page).toHaveURL(/\/pt-br/);
  await expect(page.locator(".cp-desk img")).toHaveAttribute("src", "/img/nebula-desktop-pt-1440.jpg");
  await expect(page.locator(".cp-phone img")).toHaveAttribute("src", "/img/nebula-mobile-pt-480.jpg");
  await expect(page.locator(".cp-desk img")).toHaveAttribute("alt", /^O site da Nébula Detail Studio/);
  const ok = await page.locator(".cp-desk img").evaluate(
    async (el: HTMLImageElement) =>
      (await el.decode().then(
        () => true,
        () => false,
      )) && el.naturalWidth > 0,
  );
  expect(ok).toBe(true);
});

test("Measure mode still labels the preview with its own size", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?intro=off&measure=on&smooth=off");
  const preview = page.locator(".work-art .cp");
  await preview.scrollIntoViewIfNeeded();
  const box = await preview.boundingBox();
  const label = `<Preview> ${Math.round(box?.width ?? 0)} × ${Math.round(box?.height ?? 0)}`;
  await expect(page.locator(".mz-items text", { hasText: label })).toHaveCount(1);
});
