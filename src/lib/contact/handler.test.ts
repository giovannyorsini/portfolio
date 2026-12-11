// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { ContactConfig } from "./config";
import { handleContact, handleToken, MAX_BODY_BYTES, type Deps } from "./handler";
import { createLimiter } from "./rate-limit";
import type { Sender } from "./resend";
import { MIN_AGE_MS } from "./timing";
import { issueToken } from "./token";
const NOW = 1_700_000_000_000;
const config: ContactConfig = {
  ready: true,
  dryRun: false,
  secret: "s3cret",
  to: "me@example.com",
  from: "Portfolio <onboarding@resend.dev>",
  apiKey: "re_test",
};
const form = {
  name: "Ana",
  email: "ana@example.com",
  subject: "A new website",
  message: "Hello, I'd like a quote for a site.",
  lang: "pt",
  website: "",
  token: issueToken(config.secret, NOW - MIN_AGE_MS - 1_000),
};
function setup(overrides: Partial<Deps> = {}) {
  const send = vi.fn<Sender>(async () => ({ ok: true }));
  const deps: Deps = {
    config,
    sender: () => send,
    limiter: createLimiter(5, 600_000),
    now: () => NOW,
    ...overrides,
  };
  return { send, deps };
}
function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "sec-fetch-site": "same-origin",
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.7",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
async function call(request: Request, deps: Deps) {
  const res = await handleContact(request, deps);
  return { status: res.status, body: await res.json(), headers: res.headers };
}
describe("handleContact", () => {
  it("sends a valid message as plain text with the visitor as Reply-To", async () => {
    const { send, deps } = setup();
    const res = await call(post(form), deps);
    expect(res).toMatchObject({ status: 200, body: { ok: true } });
    expect(res.headers.get("cache-control")).toBe("no-store");
    const [mail, key] = send.mock.calls[0]!;
    expect(mail).toMatchObject({
      to: "me@example.com",
      replyTo: "ana@example.com",
      subject: "[Portfolio] A new website",
    });
    expect(key).toMatch(/^contact-[\w-]{43}$/);
  });
  it("derives the same idempotency key from the same token", async () => {
    const { send, deps } = setup();
    await call(post(form), deps);
    await call(post(form), deps);
    expect(send.mock.calls[0]![1]).toBe(send.mock.calls[1]![1]);
  });
  it.each([
    ["a missing origin", { origin: "" }],
    ["another origin", { origin: "https://evil.example" }],
    ["a cross-site fetch", { "sec-fetch-site": "cross-site" }],
    ["a malformed origin", { origin: "not a url" }],
  ])("refuses %s", async (_, headers) => {
    const { send, deps } = setup();
    expect(await call(post(form, headers), deps)).toMatchObject({
      status: 403,
      body: { error: "forbidden" },
    });
    expect(send).not.toHaveBeenCalled();
  });
  it("accepts only JSON", async () => {
    const { deps } = setup();
    const res = await call(post("name=Ana", { "content-type": "application/x-www-form-urlencoded" }), deps);
    expect(res).toMatchObject({ status: 415, body: { error: "unsupported" } });
  });
  it("refuses bodies over the size cap, whether declared or streamed", async () => {
    const { send, deps } = setup();
    expect(await call(post(form, { "content-length": String(MAX_BODY_BYTES + 1) }), deps)).toMatchObject({
      status: 413,
      body: { error: "too_large" },
    });
    expect(await call(post({ ...form, message: "a ".repeat(MAX_BODY_BYTES) }), deps)).toMatchObject({
      status: 413,
    });
    expect(send).not.toHaveBeenCalled();
  });
  it.each(["not json", "[1,2]", "null", '"text"'])("refuses the body %s", async (body) => {
    const { deps } = setup();
    expect(await call(post(body), deps)).toMatchObject({ status: 400, body: { error: "bad_request" } });
  });
  it("pretends to accept a filled honeypot without sending", async () => {
    const { send, deps } = setup();
    expect(await call(post({ ...form, website: "https://spam.example" }), deps)).toMatchObject({
      status: 200,
      body: { ok: true },
    });
    expect(send).not.toHaveBeenCalled();
  });
  it.each([
    ["missing", undefined],
    ["forged", issueToken("other-secret", NOW - 10_000)],
    ["too fresh", issueToken(config.secret, NOW - 500)],
    ["expired", issueToken(config.secret, NOW - 2 * 60 * 60 * 1000)],
  ])("refuses a %s token", async (_, token) => {
    const { send, deps } = setup();
    expect(await call(post({ ...form, token }), deps)).toMatchObject({
      status: 400,
      body: { error: "token" },
    });
    expect(send).not.toHaveBeenCalled();
  });
  it("returns field codes for invalid input", async () => {
    const { send, deps } = setup();
    const res = await call(post({ ...form, email: "nope", message: "" }), deps);
    expect(res).toMatchObject({
      status: 400,
      body: { error: "invalid", fields: { email: "email", message: "required" } },
    });
    expect(send).not.toHaveBeenCalled();
  });
  it("limits each address and says when to retry", async () => {
    const { deps } = setup({ limiter: createLimiter(1, 600_000) });
    expect((await call(post(form), deps)).status).toBe(200);
    const res = await call(post(form), deps);
    expect(res).toMatchObject({ status: 429, body: { error: "rate_limited" } });
    expect(res.headers.get("retry-after")).toBe("600");
    expect((await call(post(form, { "x-forwarded-for": "198.51.100.1, 10.0.0.1" }), deps)).status).toBe(200);
  });
  it("reports a missing setup without revealing which part", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { deps } = setup({ config: { ready: false, reason: "missing_api_key" } });
    expect(await call(post(form), deps)).toEqual({
      status: 503,
      body: { ok: false, error: "unavailable" },
      headers: expect.anything(),
    });
    expect(warn).toHaveBeenCalledWith("[contact] disabled: missing_api_key");
  });
  it("maps provider failures without leaking details", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const failing = (status: number) => setup({ sender: () => async () => ({ ok: false, status }) }).deps;
    expect(await call(post(form), failing(500))).toMatchObject({
      status: 502,
      body: { error: "send_failed" },
    });
    expect(await call(post(form), failing(0))).toMatchObject({ status: 502 });
    expect(await call(post(form), failing(429))).toMatchObject({
      status: 429,
      body: { error: "rate_limited" },
    });
    expect(warn).toHaveBeenCalledWith("[contact] send failed with status 500");
    expect(JSON.stringify(warn.mock.calls)).not.toContain(form.message);
  });
});
describe("handleToken", () => {
  const get = (headers: Record<string, string> = {}) =>
    new Request("http://localhost:3000/api/contact/token", {
      headers: { "sec-fetch-site": "same-origin", ...headers },
    });
  it("issues a token that the contact handler accepts once it has aged", async () => {
    const { deps } = setup({ now: () => NOW - MIN_AGE_MS });
    const res = handleToken(get(), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const { token } = await res.json();
    expect((await call(post({ ...form, token }), setup().deps)).status).toBe(200);
  });
  it("refuses cross-site requests and a missing setup", () => {
    expect(handleToken(get({ "sec-fetch-site": "cross-site" }), setup().deps).status).toBe(403);
    expect(
      handleToken(get(), setup({ config: { ready: false, reason: "missing_secret" } }).deps).status,
    ).toBe(503);
  });
});
