import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": randomUUID() });
});
const fill = async (page: Page, message = "Olá! Gostaria de um orçamento para um site pequeno.") => {
  await page.getByLabel("Nome", { exact: true }).fill("Ana Souza");
  await page.getByLabel("E-mail", { exact: true }).fill("ana@example.com");
  await page.getByLabel("Assunto", { exact: true }).fill("Site para a padaria");
  await page.getByLabel("Mensagem", { exact: true }).fill(message);
};
const send = (page: Page) => page.getByRole("button", { name: "Enviar mensagem" });
const status = (page: Page) => page.locator(".cf-status");
const open = async (page: Page) => {
  await page.goto("/pt-br?intro=off");
  await expect(send(page)).toBeEnabled();
};
test("an empty form points at each field and focuses the first", async ({ page }) => {
  await open(page);
  await send(page).click();
  await expect(page.locator(".cf-err")).toHaveCount(4);
  await expect(status(page)).toHaveText("Confira os campos destacados.");
  await expect(page.getByLabel("Nome", { exact: true })).toBeFocused();
  const name = page.getByLabel("Nome", { exact: true });
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription("Preencha este campo.");
  await expect(page.locator("#live-region")).toHaveText("Confira os campos destacados.");
});
test("errors clear as the fields are fixed", async ({ page }) => {
  await open(page);
  await send(page).click();
  await fill(page);
  await page.getByLabel("E-mail", { exact: true }).fill("ana@");
  await expect(page.locator(".cf-err")).toHaveText(["Digite um e-mail válido, como nome@exemplo.com."]);
  await page.getByLabel("E-mail", { exact: true }).fill("ana@example.com");
  await expect(page.locator(".cf-err")).toHaveCount(0);
  await expect(status(page)).toHaveCount(0);
});
test("a valid message is sent and the form resets", async ({ page }) => {
  await open(page);
  await fill(page);
  await send(page).click();
  await expect(send(page)).toHaveAttribute("aria-busy", "true");
  await expect(status(page)).toHaveText("Enviando…");
  await expect(status(page)).toHaveText(
    "Obrigado, sua mensagem foi enviada. Vou responder no e-mail que você informou.",
    { timeout: 10_000 },
  );
  await expect(send(page)).not.toHaveAttribute("aria-busy");
  await expect(page.getByLabel("Mensagem", { exact: true })).toHaveValue("");
  await expect(page.locator(".cf-count")).toHaveText("0/2000");
});
test("a double click sends one request", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (r) => r.method() === "POST" && r.url().endsWith("/api/contact") && posts.push(r.url()));
  await open(page);
  await fill(page);
  await send(page).dblclick();
  await expect(status(page)).toHaveAttribute("data-tone", "ok", { timeout: 10_000 });
  expect(posts).toHaveLength(1);
});
test("the copy follows a language switch", async ({ page }) => {
  await open(page);
  await send(page).click();
  await page.locator('.lang-btn[data-lang="en"]').click();
  await expect(page.getByLabel("Name", { exact: true })).toHaveAccessibleDescription("Please fill this in.");
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
  await expect(page.getByRole("form", { name: "Contact form" })).toBeVisible();
});
test("the counter tracks characters, not bytes", async ({ page }) => {
  await open(page);
  await page.getByLabel("Mensagem", { exact: true }).fill("ação 👋");
  await expect(page.locator(".cf-count")).toHaveText("6/2000");
});
test("the honeypot is out of sight and out of the tab order", async ({ page }) => {
  await open(page);
  const trap = page.locator("#cf-hp");
  await expect(trap).toHaveAttribute("tabindex", "-1");
  expect((await trap.boundingBox())?.x ?? 0).toBeLessThan(-1000);
  await page.getByLabel("Mensagem", { exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(send(page)).toBeFocused();
});
for (const [what, route, status_, text] of [
  [
    "a disabled setup",
    "**/api/contact/token",
    503,
    "O formulário não está disponível agora. Escreva para o e-mail abaixo.",
  ],
  [
    "the rate limit",
    "**/api/contact",
    429,
    "Muitas mensagens em pouco tempo. Tente de novo em alguns minutos ou escreva para o e-mail abaixo.",
  ],
  [
    "a provider failure",
    "**/api/contact",
    502,
    "Não foi possível enviar a mensagem. Tente de novo ou escreva para o e-mail abaixo.",
  ],
] as const) {
  test(`${what} points to the email address`, async ({ page }) => {
    await page.route(route, (r) => r.fulfill({ status: status_, json: { ok: false } }));
    await open(page);
    await fill(page);
    await send(page).click();
    await expect(status(page)).toHaveText(text, { timeout: 10_000 });
    await expect(status(page)).toHaveAttribute("data-tone", "error");
  });
}
