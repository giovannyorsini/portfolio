import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo(0, top), y);

test("the progress bar fills and the header turns solid as the page scrolls", async ({ page }) => {
  await page.goto("/?smooth=off");
  const bar = page.locator(".progress-bar");
  await expect(bar).toHaveAttribute("style", /scaleX\(0\)/);
  await expect(page.locator(".site-header")).not.toHaveClass(/is-scrolled/);

  await scrollTo(page, 100_000);
  // Firefox can stop a fraction of a pixel short of the bottom.
  await expect
    .poll(async () => Number((await bar.getAttribute("style"))?.match(/scaleX\(([\d.]+)\)/)?.[1] ?? 0))
    .toBeGreaterThan(0.999);
  await expect(page.locator(".site-header")).toHaveClass(/is-scrolled/);
});

test("the scrollspy marks the section in the middle and the indicator follows", async ({ page }) => {
  await page.goto("/?smooth=off");
  await page.locator("#stack").scrollIntoViewIfNeeded();
  await scrollTo(
    page,
    await page.locator("#stack").evaluate((el) => el.getBoundingClientRect().top + scrollY),
  );
  const link = page.locator('.nav-list a[href="#stack"]');
  await expect(link).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".nav-list a[aria-current]")).toHaveCount(1);

  const ind = page.locator(".nav-ind");
  await expect(ind).toHaveCSS("opacity", "1");
  await expect
    .poll(async () => {
      const [a, i] = await Promise.all([link.boundingBox(), ind.boundingBox()]);
      return Math.round(Math.abs((a?.x ?? 0) - (i?.x ?? 0)) + Math.abs((a?.width ?? 0) - (i?.width ?? 0)));
    })
    .toBeLessThanOrEqual(1);
});

test("anchor links glide below the header and move focus to the section", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/has-smooth/);
  await page.locator('.nav-list a[href="#about"]').click();
  await expect(page.locator("#about")).toBeFocused();
  await expect(page).toHaveURL(/#about$/);
  const expected = await page.locator(".site-header").evaluate((el) => (el as HTMLElement).offsetHeight + 8);
  // Scroll positions are whole pixels, section tops may not be.
  await expect
    .poll(() => page.locator("#about").evaluate((el) => el.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(expected - 1);
  const top = await page.locator("#about").evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeLessThanOrEqual(expected + 1);
});

test("?smooth=off keeps native scrolling", async ({ page }) => {
  await page.goto("/?smooth=off");
  await expect(page.locator("html")).not.toHaveClass(/has-smooth/);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test("the preview layers drift at different speeds", async ({ page }) => {
  await page.goto("/?smooth=off");
  const read = () =>
    page.evaluate(() =>
      [".cp-desk", ".cp-phone"].map((s) => (document.querySelector(s) as HTMLElement).style.transform),
    );
  await expect.poll(async () => (await read())[0]).toMatch(/translate3d/);
  const before = await read();
  await scrollTo(page, 600);
  await expect.poll(read).not.toEqual(before);
  const [desk, phone] = (await read()).map((t) => Math.abs(parseFloat(t.split(",")[1] ?? "0")));
  expect(phone).toBeGreaterThan(desk ?? 0);
});
