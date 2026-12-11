import { randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { issueToken } from "../../src/lib/contact/token";
import { APP_URL } from "../urls";
import { TEST_SECRET } from "../contact";
test.skip(({ browserName }) => browserName !== "chromium", "API checks don't depend on the browser");
const form = () => ({
  name: "Ana Souza",
  email: "ana@example.com",
  subject: "A new website",
  message: "Hello, I'd like a quote for a small site.",
  lang: "en",
  website: "",
  token: issueToken(TEST_SECRET, Date.now() - 5_000),
});
const send = (
  request: APIRequestContext,
  data: object,
  ip = randomUUID(),
  headers: Record<string, string> = {},
) => request.post("/api/contact", { data, headers: { origin: APP_URL, "x-forwarded-for": ip, ...headers } });
test("the token endpoint hands out an uncached token", async ({ request }) => {
  const res = await request.get("/api/contact/token");
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toBe("no-store");
  expect((await res.json()).token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
});
test("a valid message is accepted", async ({ request }) => {
  const res = await send(request, form());
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ ok: true });
});
test("a fresh token from the endpoint works once it has aged", async ({ request }) => {
  const { token } = await (await request.get("/api/contact/token")).json();
  expect((await send(request, { ...form(), token })).status()).toBe(400);
  await new Promise((resolve) => setTimeout(resolve, 3_200));
  expect((await send(request, { ...form(), token })).status()).toBe(200);
});
test("other origins are refused", async ({ request }) => {
  const res = await send(request, form(), undefined, { origin: "https://evil.example" });
  expect(res.status()).toBe(403);
});
test("invalid fields come back as codes", async ({ request }) => {
  const res = await send(request, { ...form(), email: "nope", subject: "" });
  expect(res.status()).toBe(400);
  expect(await res.json()).toEqual({
    ok: false,
    error: "invalid",
    fields: { email: "email", subject: "required" },
  });
});
test("a burst from one address is rate limited", async ({ request }) => {
  const ip = randomUUID();
  for (let i = 0; i < 5; i++) expect((await send(request, form(), ip)).status()).toBe(200);
  const res = await send(request, form(), ip);
  expect(res.status()).toBe(429);
  expect(Number(res.headers()["retry-after"])).toBeGreaterThan(0);
});
test("only POST is allowed", async ({ request }) => {
  expect((await request.get("/api/contact")).status()).toBe(405);
});
