import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test("groups reveal when scrolled into view, once", async ({ page }) => {
  await page.goto("/?smooth=off");
  const head = page.locator("#how .sec-head");
  await expect(page.locator("#work .sec-head")).toHaveClass(/is-in/);
  await expect(head).not.toHaveClass(/is-in/);

  await head.scrollIntoViewIfNeeded();
  await expect(head).toHaveClass(/is-in/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(head).toHaveClass(/is-in/);
});

test("toolkit rows stagger by row and their icons by position", async ({ page }) => {
  await page.goto("/?smooth=off");
  const rows = page.locator(".spec-row");
  await expect(rows).toHaveCount(4);
  const delays = await rows.evaluateAll((els) =>
    els.map((el) => (el as HTMLElement).style.getPropertyValue("--d")),
  );
  expect(delays).toEqual(["0ms", "90ms", "180ms", "270ms"]);

  const row = rows.nth(1);
  await row.scrollIntoViewIfNeeded();
  await expect(row).toHaveClass(/is-in/);
  const toolDelays = await row
    .locator(".tool")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).transitionDelay.split(",")[0]?.trim()));
  expect(toolDelays).toEqual(["0.14s", "0.18s", "0.22s", "0.26s", "0.3s", "0.34s"]);
});
