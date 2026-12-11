import { expect, test, type Locator, type Page } from "@playwright/test";
const EMAIL = "contact@giovannyorsini.dev";
test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
const stubClipboard = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { copied: string[] };
    w.copied = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void w.copied.push(text) },
    });
  });
const copied = (page: Page) => page.evaluate(() => (window as unknown as { copied: string[] }).copied);
const button = (page: Page) => page.locator(".mail-copy");
test("clicking the address copies it and says so", async ({ page }) => {
  await stubClipboard(page);
  await page.goto("/pt-br?intro=off");
  await expect(button(page)).toHaveAccessibleName(`${EMAIL}, copiar para a área de transferência`);
  await expect(page.locator(".mail-link")).toBeHidden();
  await button(page).click();
  expect(await copied(page)).toEqual([EMAIL]);
  await expect(page.locator(".mail-copied")).toHaveCSS("opacity", "1");
  await expect(page.locator("#live-region")).toHaveText("Copiado");
  await expect(page.locator(".mail-copied")).toHaveCSS("opacity", "0", { timeout: 4_000 });
});
test("Enter and Space copy it too", async ({ page }) => {
  await stubClipboard(page);
  await page.goto("/?intro=off");
  await expect(button(page)).toHaveAccessibleName(`${EMAIL}, copy to clipboard`);
  await button(page).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect.poll(() => copied(page)).toEqual([EMAIL, EMAIL]);
  await expect(page.locator(".mail-copied")).toHaveText("Copied");
});
test("the address lands on the real clipboard", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium lets tests read the system clipboard");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?intro=off");
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await button(page).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
});
const STYLE = [
  "color",
  "font-weight",
  "font-size",
  "padding-bottom",
  "background-image",
  "background-size",
  "transition",
];
const look = (el: Locator) =>
  el.evaluate((node, props) => {
    const style = getComputedStyle(node);
    const box = node.getBoundingClientRect();
    const line = node.closest(".mail-line")!.getBoundingClientRect();
    return {
      style: Object.fromEntries(props.map((p) => [p, style.getPropertyValue(p)])) as Record<string, string>,
      box: [box.left - line.left, box.top - line.top, box.width, box.height].map(Math.round),
      line: Math.round(line.height),
    };
  }, STYLE);
test("the button looks and measures like the old link, at rest and on hover", async ({ browser }) => {
  const nojs = await browser.newPage({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const js = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  await nojs.goto("/?intro=off&theme=dark");
  await js.goto("/?intro=off&theme=dark");
  const link = nojs.locator(".mail-link");
  await expect(link).toBeVisible();
  await expect(nojs.locator(".mail-copy")).toBeHidden();
  await js.locator("#contact").scrollIntoViewIfNeeded();
  await nojs.locator("#contact").scrollIntoViewIfNeeded();
  expect(await look(button(js).locator(".link-u"))).toEqual(await look(link));
  await link.hover();
  await button(js).hover();
  const hovered = (await look(link)).style["background-size"];
  expect(hovered).toBe("100% 1.5px, 100% 4px");
  await expect
    .poll(async () => (await look(button(js).locator(".link-u"))).style["background-size"])
    .toBe(hovered);
  await js.mouse.move(0, 0);
  await button(js).focus();
  await js.keyboard.press("Shift+Tab");
  await js.keyboard.press("Tab");
  await expect
    .poll(async () => (await look(button(js).locator(".link-u"))).style["background-size"])
    .toBe(hovered);
  await nojs.close();
  await js.close();
});
