import { expect, test } from "@playwright/test";

const NOW = new Date("2026-12-07T17:30:00Z");

for (const [zone, place, diff] of [
  ["America/New_York", "New York, GMT−5", "Brasília is 2 h ahead of you."],
  ["America/Los_Angeles", "Los Angeles, GMT−8", "Brasília is 5 h ahead of you."],
  ["Asia/Kolkata", "Kolkata, GMT+5:30", "Brasília is 8 h 30 min behind you."],
] as const) {
  test.describe(`a visitor in ${zone}`, () => {
    test.use({ timezoneId: zone });

    test("sees both clocks and the time difference", async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto("/?intro=off");
      await expect(page.locator("#clk-me .clk-time")).toHaveText("2:30 PM");
      await expect(page.locator("#clk-you")).toBeVisible();
      await expect(page.locator("#clk-you .clk-c")).toHaveText(place);
      await expect(page.locator(".clk-diff")).toHaveText(diff);
      await expect(page.locator(".ct-time")).toHaveText("Right now in Brasília: 2:30 PM.");
    });
  });
}

test.describe("a visitor in Brazil", () => {
  test.use({ timezoneId: "America/Manaus" });

  test("sees only Brasília's clock", async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto("/pt-br?intro=off");
    await expect(page.locator("#clk-me .clk-time")).toHaveText("14:30");
    await expect(page.locator(".pc-clocks")).toHaveClass(/is-single/);
    await expect(page.locator("#clk-you")).toBeHidden();
    await expect(page.locator(".clk-diff")).toBeHidden();
    await expect(page.locator(".ct-time")).toHaveText("Agora em Brasília: 14:30.");
  });
});

test.describe("the production build", () => {
  test.use({ timezoneId: "America/New_York" });

  test("ignores ?tz and uses the device's zone", async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto("/?intro=off&tz=America/Sao_Paulo");
    await expect(page.locator("#clk-you .clk-c")).toHaveText("New York, GMT−5");
  });
});

test("the clock text switches language with the page", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.goto("/?intro=off");
  await expect(page.locator("#clk-me .clk-time")).toHaveText(/PM/);
  await page.locator('.lang-btn[data-lang="pt"]').click();
  await expect(page.locator("#clk-me .clk-time")).toHaveText("14:30");
  await expect(page.locator(".ct-time")).toHaveText("Agora em Brasília: 14:30.");
});
