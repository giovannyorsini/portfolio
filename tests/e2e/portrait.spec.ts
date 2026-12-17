import { expect, test, type Locator } from "@playwright/test";

const loaded = (img: Locator) =>
  img.evaluate(async (el: HTMLImageElement) => {
    el.loading = "eager";
    await el.decode().catch(() => null);
    return { ok: el.naturalWidth > 0, src: el.currentSrc };
  });

test("the hero card and About show the portrait in a modern format", async ({ page, browserName }) => {
  await page.goto("/?intro=off");
  const card = page.locator(".pc-av img");
  const about = page.locator(".portrait img");
  await expect(card).toHaveAttribute("alt", "");
  await expect(about).toHaveAttribute("alt", "Portrait of Giovanny Orsini");

  const [c, a] = [await loaded(card), await loaded(about)];
  expect(c.ok && a.ok).toBe(true);
  if (browserName === "chromium") {
    expect(c.src).toMatch(/portrait-square-\d+\.avif$/);
    expect(a.src).toMatch(/portrait-\d+\.avif$/);
  }
  const box = await about.boundingBox();
  expect(Math.abs((box?.width ?? 0) / (box?.height ?? 1) - 0.8)).toBeLessThan(0.01);
});

test("the About portrait is described in Portuguese on /pt-br", async ({ page }) => {
  await page.goto("/pt-br?intro=off");
  await expect(page.locator(".portrait img")).toHaveAttribute("alt", "Retrato de Giovanny Orsini");
  await page.locator('.lang-btn[data-lang="en"]').click();
  await expect(page.locator(".portrait img")).toHaveAttribute("alt", "Portrait of Giovanny Orsini");
});

test("a browser without AVIF or WebP falls back to the JPEG", async ({ page }) => {
  await page.goto("/?intro=off");
  // A browser that supports neither type only reads the <img>, so render that alone.
  const result = await page.locator(".portrait img").evaluate(async (el: HTMLImageElement) => {
    const bare = new Image(el.width, el.height);
    bare.sizes = el.sizes;
    bare.srcset = el.srcset;
    bare.src = el.getAttribute("src") ?? "";
    document.body.append(bare);
    await bare.decode();
    return { ok: bare.naturalWidth > 0, src: bare.currentSrc };
  });
  expect(result.ok).toBe(true);
  expect(result.src).toMatch(/portrait-\d+\.jpg$/);
});
