import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test("the water runs down the gutter, clicks each hanger and lands at the email button", async ({ page }) => {
  await page.goto("/?intro=off&smooth=off");
  const channel = page.locator(".channel");
  const hangers = channel.locator(".ch-hanger");
  await expect(hangers).toHaveCount(5);
  await expect(channel.locator(".ch-drop")).toHaveCSS("opacity", "0");
  await expect(channel.locator(".ch-hanger.is-hit")).toHaveCount(0);

  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(channel.locator(".ch-drop")).toHaveCSS("opacity", "1");
  await expect.poll(() => channel.locator(".ch-hanger.is-hit").count()).toBeGreaterThan(0);
  await expect(channel).not.toHaveClass(/is-landed/);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(channel).toHaveClass(/is-landed/);
  await expect(channel.locator(".ch-hanger.is-hit")).toHaveCount(5);

  const [drop, cta] = await Promise.all([
    channel.locator(".ch-drop").boundingBox(),
    page.locator(".contact-cta").boundingBox(),
  ]);
  expect(
    Math.abs((drop?.y ?? 0) + (drop?.height ?? 0) / 2 - ((cta?.y ?? 0) + (cta?.height ?? 0) / 2)),
  ).toBeLessThan(2);
  expect((cta?.x ?? 0) - ((drop?.x ?? 0) + (drop?.width ?? 0) / 2)).toBeCloseTo(14, 0);
});

test("the gutter follows the email button when the layout changes", async ({ page }) => {
  await page.goto("/?intro=off&smooth=off");
  const end = () => page.locator(".ch-ring").evaluate((el) => Number(el.getAttribute("cy")));
  await expect.poll(end).toBeGreaterThan(0);
  const before = await end();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(end).not.toBe(before);
});
