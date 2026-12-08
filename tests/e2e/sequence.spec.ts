import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("the snippet types itself, then the card assembles and the preview shows", async ({ page }) => {
  await page.goto("/");
  const pg = page.locator("#pg");
  await expect(pg).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("#pg-t-code")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".pg-state")).toHaveAttribute("data-s", "busy");
  await expect(page.locator(".pg-state-t")).toHaveText("Rendering…");
  await expect(page.locator("#pg-code .caret")).toBeAttached();
  await expect(page.locator("#pg-code pre")).toHaveAttribute("tabindex", "-1");
  await expect(page.locator("#pg-code .cl.is-hot")).toHaveCount(1, { timeout: 5000 });

  await expect(page.locator("#pg-t-prev")).toHaveAttribute("aria-selected", "true", { timeout: 8000 });
  await expect(pg).not.toHaveAttribute("aria-busy", { timeout: 4000 });
  await expect(page.locator(".pg-state-t")).toHaveText("Rendered");
  await expect(page.locator("#pg-code .tk.on")).toHaveCount(28);
  await expect(page.locator("#pg-code .caret")).toHaveCount(0);
  await expect(page.locator("#pg-code pre")).toHaveAttribute("tabindex", "0");
});

test("a tab click ends the sequence on that tab", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#pg")).toHaveAttribute("aria-busy", "true");
  await page.locator("#pg-t-prev").click();
  await expect(page.locator("#pg")).not.toHaveAttribute("aria-busy");
  await expect(page.locator("#pg-t-prev")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".pg-state-t")).toHaveText("Rendered");
  await expect(page.locator("#pg-code .tk.on")).toHaveCount(28);
});

test("replay plays the sequence again", async ({ page }) => {
  await page.goto("/?intro=off");
  await expect(page.locator(".pg-state-t")).toHaveText("Rendered");
  await page.locator(".pg-replay").click();
  await expect(page.locator("#pg")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator(".pg-state-t")).toHaveText("Rendering…");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("opens on the finished card and replay only shows the code", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".pg-state")).toHaveAttribute("data-s", "done");
    await expect(page.locator("#pg")).not.toHaveAttribute("aria-busy");
    await page.locator(".pg-replay").click();
    await expect(page.locator("#pg-t-code")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#pg")).not.toHaveAttribute("aria-busy");
  });
});

test("the code strings follow a language switch", async ({ page }) => {
  await page.goto("/?intro=off");
  await page.locator("#pg-t-code").click();
  await page.locator('.lang-btn[data-lang="pt"]').click();
  await expect(page.locator('.tk[data-k="x4.card.role"]')).toHaveText('"Desenvolvedor web full-stack"');
  await expect(page.locator(".pg-state-t")).toHaveText("Renderizado");
});
