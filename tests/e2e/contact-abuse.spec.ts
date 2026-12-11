import { randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { issueToken } from "../../src/lib/contact/token";
import { TEST_SECRET } from "../contact";
import { APP_URL } from "../urls";
test.skip(({ browserName }) => browserName !== "chromium", "API checks don't depend on the browser");
const valid = () => ({
  name: "Ana Souza",
  email: "ana@example.com",
  subject: "A new website",
  message: "Hello, I'd like a quote for a small site.",
  lang: "en",
  website: "",
  token: issueToken(TEST_SECRET, Date.now() - 5_000),
});
type Extra = { ip?: string; headers?: Record<string, string>; raw?: string };
function post(
  request: APIRequestContext,
  data: object,
  { ip = randomUUID(), headers = {}, raw }: Extra = {},
) {
  const base = { origin: APP_URL, "x-forwarded-for": ip };
  if (raw === undefined) return request.post("/api/contact", { data, headers: { ...base, ...headers } });
  return request.post("/api/contact", {
    data: raw,
    headers: { ...base, "content-type": "application/json", ...headers },
  });
}
const code = async (res: Awaited<ReturnType<typeof post>>) => (await res.json()).error;
test("a filled honeypot looks like a success", async ({ request }) => {
  const res = await post(request, { ...valid(), website: "https://spam.example" });
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ ok: true });
});
test("a token used too fast is refused", async ({ request }) => {
  const res = await post(request, { ...valid(), token: issueToken(TEST_SECRET, Date.now()) });
  expect(res.status()).toBe(400);
  expect(await code(res)).toBe("token");
});
test("expired, tampered and foreign tokens are refused", async ({ request }) => {
  const fresh = valid().token;
  const tokens = [
    issueToken(TEST_SECRET, Date.now() - 2 * 60 * 60 * 1000),
    issueToken("another-secret", Date.now() - 5_000),
    fresh.slice(0, -2) + (fresh.endsWith("aa") ? "bb" : "aa"),
    "x".repeat(500),
    "",
  ];
  for (const token of tokens) {
    const res = await post(request, { ...valid(), token });
    expect([res.status(), await code(res)], token.slice(0, 12)).toEqual([400, "token"]);
  }
  const withoutToken: Record<string, unknown> = valid();
  delete withoutToken.token;
  expect((await post(request, withoutToken)).status()).toBe(400);
});
test("another origin, a missing origin and a cross-site fetch are refused", async ({ request }) => {
  const cases: Record<string, string>[] = [
    { origin: "https://evil.example" },
    { origin: "null" },
    { "sec-fetch-site": "cross-site" },
    { "sec-fetch-site": "same-site" },
  ];
  for (const headers of cases) {
    expect((await post(request, valid(), { headers })).status(), JSON.stringify(headers)).toBe(403);
  }
  const noOrigin = await request.post("/api/contact", { data: valid(), headers: { origin: "" } });
  expect(noOrigin.status()).toBe(403);
});
test("a cross-site token request is refused", async ({ request }) => {
  const res = await request.get("/api/contact/token", { headers: { "sec-fetch-site": "cross-site" } });
  expect(res.status()).toBe(403);
});
test("only JSON objects are accepted", async ({ request }) => {
  const form = await request.post("/api/contact", {
    form: { name: "Ana" },
    headers: { origin: APP_URL, "x-forwarded-for": randomUUID() },
  });
  expect(form.status()).toBe(415);
  for (const raw of ["not json", "[1,2,3]", "null", '"text"']) {
    expect((await post(request, {}, { raw })).status(), raw).toBe(400);
  }
});
test("an oversized body is refused", async ({ request }) => {
  const res = await post(request, { ...valid(), message: "word ".repeat(2_000) });
  expect(res.status()).toBe(413);
  expect(await code(res)).toBe("too_large");
});
test("line breaks in single-line fields are neutralized, not rejected as headers", async ({ request }) => {
  const res = await post(request, {
    ...valid(),
    name: "Ana\r\nBcc: victim@example.com",
    subject: "Quote\r\nContent-Type: text/html",
  });
  expect(res.status()).toBe(200);
});
test("an address that smuggles a second recipient is refused", async ({ request }) => {
  for (const email of [
    "ana@example.com,victim@example.com",
    "ana@example.com\r\nBcc: v@example.com",
    '"a b"@example.com',
  ]) {
    const res = await post(request, { ...valid(), email });
    expect([res.status(), (await res.json()).fields?.email], email).toEqual([400, "email"]);
  }
});
test("HTML and script text count as plain text", async ({ request }) => {
  const res = await post(request, {
    ...valid(),
    message: "<script>alert(1)</script> Please call me about a site.",
  });
  expect(res.status()).toBe(200);
});
test("link spam and gibberish are refused", async ({ request }) => {
  const links = await post(request, {
    ...valid(),
    message: "Buy now http://a.example http://b.example http://c.example please",
  });
  expect((await links.json()).fields).toEqual({ message: "links" });
  const noise = await post(request, { ...valid(), message: "!!!!!!!!!!!!!!!! 1234567890" });
  expect((await noise.json()).fields).toEqual({ message: "gibberish" });
});
test("values of the wrong type are treated as empty", async ({ request }) => {
  const res = await post(request, { ...valid(), name: { $ne: "" }, subject: ["x"], message: 12345 });
  expect(res.status()).toBe(400);
  expect((await res.json()).fields).toEqual({ name: "required", subject: "required", message: "required" });
});
test("errors never echo what was sent", async ({ request }) => {
  const secret = "very-private-text-" + randomUUID();
  const res = await post(request, { ...valid(), email: secret });
  expect(await res.text()).not.toContain(secret);
});
