// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { Mail } from "./email";
import { dryRunSender, resendSender } from "./resend";

const MAIL: Mail = {
  from: "Portfolio <onboarding@resend.dev>",
  to: "me@example.com",
  replyTo: "ana@example.com",
  subject: "[Portfolio] Hello",
  text: "Body",
};

describe("resendSender", () => {
  it("posts the mail to Resend with the key and an idempotency key", async () => {
    const fetcher = vi.fn(async () => new Response('{"id":"1"}', { status: 200 }));
    expect(await resendSender("re_123", fetcher)(MAIL, "contact/abc")).toEqual({ ok: true });

    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_123", "Idempotency-Key": "contact/abc" });
    expect(JSON.parse(String(init.body))).toEqual({
      from: MAIL.from,
      to: ["me@example.com"],
      reply_to: "ana@example.com",
      subject: "[Portfolio] Hello",
      text: "Body",
    });
  });

  it.each([400, 403, 422, 429, 500])("reports a %i from Resend", async (status) => {
    const fetcher = vi.fn(async () => new Response("{}", { status }));
    expect(await resendSender("re_123", fetcher)(MAIL, "k")).toEqual({ ok: false, status });
  });

  it("reports network errors and timeouts as status 0", async () => {
    const fetcher = vi.fn(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError");
    });
    expect(await resendSender("re_123", fetcher)(MAIL, "k")).toEqual({ ok: false, status: 0 });
  });

  it("sends nothing in dry-run mode", async () => {
    expect(await dryRunSender(MAIL, "k")).toEqual({ ok: true });
  });
});
