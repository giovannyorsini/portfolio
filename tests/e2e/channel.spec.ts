import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test("the water runs down the gutter, clicks each hanger and lands at the send button", async ({ page }) => {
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

  const gap = async () => {
    const [drop, cta] = await Promise.all([
      channel.locator(".ch-drop").boundingBox(),
      page.locator(".contact-cta").boundingBox(),
    ]);
    if (!drop || !cta) return { dy: Infinity, dx: Infinity };
    return {
      dy: Math.abs(drop.y + drop.height / 2 - (cta.y + cta.height / 2)),
      dx: cta.x - (drop.x + drop.width / 2),
    };
  };
  await expect.poll(async () => (await gap()).dy).toBeLessThan(2);
  expect((await gap()).dx).toBeCloseTo(14, 0);
});

test("the gutter follows the send button when the layout changes", async ({ page }) => {
  await page.goto("/?intro=off&smooth=off");
  const end = () => page.locator(".ch-ring").evaluate((el) => Number(el.getAttribute("cy")));
  await expect.poll(end).toBeGreaterThan(0);
  const before = await end();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(end).not.toBe(before);
});
