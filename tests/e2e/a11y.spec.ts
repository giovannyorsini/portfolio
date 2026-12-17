import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

// Faint aria-hidden decoration: photo-slot monograms and code line numbers.
const DECORATIVE = [".pc-av > span", ".portrait-mono", ".cl-n"];

const axe = (page: Page) => DECORATIVE.reduce((b, sel) => b.exclude(sel), new AxeBuilder({ page }));

for (const path of ["/", "/pt-br"]) {
  for (const theme of ["dark", "light"]) {
    test(`${path} in ${theme} has no WCAG A/AA violations`, async ({ page, browserName }) => {
      test.skip(browserName === "firefox", "Playwright's Firefox crashes during axe's full-page scan");
      await page.goto(`${path}?theme=${theme}&intro=off`);
      await expect(page.locator(".mz-btn")).toBeVisible();
      const { violations } = await axe(page).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual(
        [],
      );
    });
  }
}

test("Measure mode's labels and code view stay readable", async ({ page }) => {
  await page.goto("/?theme=light&intro=off&measure=on");
  await page.locator("#pg-t-code").click();
  const { violations } = await axe(page).withRules(["color-contrast"]).analyze();
  expect(violations.map((v) => v.nodes.map((n) => n.target.join(" ")).join(", "))).toEqual([]);
});
