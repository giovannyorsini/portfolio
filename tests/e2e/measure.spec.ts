import { expect, test } from "@playwright/test";

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("appears after the card renders, toggles with M and announces itself", async ({ page }) => {
    await page.goto("/?intro=off");
    const btn = page.locator(".mz-btn");
    await expect(btn).toBeVisible();
    await expect(btn).toHaveClass(/is-in/);
    await expect(page.locator("svg.mz")).toBeHidden();

    await page.keyboard.press("m");
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveClass(/is-measuring/);
    await expect(page.locator("#live-region")).toHaveText(/Measure mode on/);
    await expect(page.locator(".mz-items text").first()).toBeAttached();

    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("svg.mz")).toBeHidden();
    await expect(page.locator("#live-region")).toHaveText("Measure mode off.");
  });

  test("labels match the measured components to within a pixel", async ({ page }) => {
    await page.goto("/?intro=off&measure=on");
    await expect(page.locator(".mz-items text").first()).toBeAttached();
    const labels = await page.locator(".mz-items text").allTextContents();
    const h1 = labels.find((l) => l.startsWith("<h1>"));
    const pg = labels.find((l) => l.startsWith("<Playground>"));
    expect(h1).toBeTruthy();
    expect(pg).toBeTruthy();
    for (const [label, selector] of [
      [h1, ".hero-h1"],
      [pg, ".pg"],
    ] as const) {
      const [w, h] = (label ?? "").split(" ").slice(1).join(" ").split(" × ").map(Number);
      const box = await page.locator(selector).boundingBox();
      expect(Math.abs((w ?? 0) - (box?.width ?? 0))).toBeLessThanOrEqual(1);
      expect(Math.abs((h ?? 0) - (box?.height ?? 0))).toBeLessThanOrEqual(1);
    }
    await expect(page.locator(".mz-cols text")).toHaveText("gutter 24");
  });

  test("stays on for the visit", async ({ page }) => {
    await page.goto("/?intro=off");
    await page.locator(".mz-btn").click();
    await page.reload();
    await expect(page.locator(".mz-btn")).toHaveAttribute("aria-pressed", "true");
  });

  test("shows the type of the text under the pointer", async ({ page }) => {
    await page.goto("/?intro=off&measure=on");
    await expect(page.locator(".mz-btn")).toHaveAttribute("aria-pressed", "true");
    const lede = await page.locator(".hero-lede").boundingBox();
    await page.mouse.move((lede?.x ?? 0) + 20, (lede?.y ?? 0) + 10);
    await expect(page.locator(".mz-tip")).toBeVisible();
    await expect(page.locator(".mz-tip")).toHaveText(/^<p> 18px \/ 29px, Archivo 400$/);
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("waits below the hero before it shows", async ({ page }) => {
    await page.goto("/?intro=off&smooth=off");
    const btn = page.locator(".mz-btn");
    await expect(btn).toHaveClass(/is-tucked/);
    await expect(btn).toBeHidden();
    await page.locator("#work").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 600));
    await expect(btn).not.toHaveClass(/is-tucked/);
    await expect(btn).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(btn).toHaveClass(/is-tucked/);
  });
});
