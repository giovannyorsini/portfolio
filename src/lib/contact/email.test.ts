import { describe, expect, it } from "vitest";
import { buildMail } from "./email";
import { normalize } from "./fields";

describe("buildMail", () => {
  it("sends to the owner and replies to the visitor", () => {
    const input = normalize({
      name: "Ana\r\nBcc: x@example.com",
      email: "ana@example.com",
      subject: "Quote\nTo: y@example.com",
      message: "<b>Hello</b>\nCan we talk?",
      lang: "pt",
    });
    const mail = buildMail(input, { from: "Portfolio <onboarding@resend.dev>", to: "me@example.com" });
    expect(mail.from).toBe("Portfolio <onboarding@resend.dev>");
    expect(mail.to).toBe("me@example.com");
    expect(mail.replyTo).toBe("ana@example.com");
    expect(mail.subject).toBe("[Portfolio] Quote To: y@example.com");
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.text).toContain("Name: Ana Bcc: x@example.com");
    expect(mail.text).toContain("Language: Portuguese (pt-BR)");
    expect(mail.text).toContain("Message:\n<b>Hello</b>\nCan we talk?");
  });
});
