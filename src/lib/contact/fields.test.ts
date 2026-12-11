import { describe, expect, it } from "vitest";
import { hasErrors, multiLine, normalize, singleLine, validate, type ContactInput } from "./fields";

const good: ContactInput = {
  name: "Ana Souza",
  email: "ana@example.com",
  subject: "Website for my bakery",
  message: "Hi Giovanny, I'd like a quote for a small website.",
  lang: "pt",
};

describe("cleaning", () => {
  it("flattens anything that could break an email header", () => {
    expect(singleLine("Ana\r\nBcc: victim@example.com")).toBe("Ana Bcc: victim@example.com");
    expect(singleLine("  a\t\u2028b\u0085c \u0000 ")).toBe("a b c");
  });

  it("keeps the message's paragraphs but not control characters", () => {
    expect(multiLine("Hello\r\n\r\n\r\n\r\n\r\nthere  \u0007\nbye")).toBe("Hello\n\n\nthere\nbye");
  });

  it("normalizes raw input whatever its shape", () => {
    expect(normalize({ name: "  Ana  ", email: " ANA@Example.COM ", subject: 7, lang: "de" })).toEqual({
      name: "Ana",
      email: "ana@example.com",
      subject: "",
      message: "",
      lang: "en",
    });
  });
});

describe("validate", () => {
  it("accepts a normal message", () => {
    expect(validate(good)).toEqual({});
    expect(hasErrors(validate(good))).toBe(false);
  });

  it("reports each missing field", () => {
    expect(validate({ ...good, name: "", email: "", subject: "", message: "" })).toEqual({
      name: "required",
      email: "required",
      subject: "required",
      message: "required",
    });
  });

  it("enforces lengths, counting characters rather than bytes", () => {
    expect(validate({ ...good, subject: "Hi" }).subject).toBe("too_short");
    expect(validate({ ...good, message: "Too short" }).message).toBe("too_short");
    expect(validate({ ...good, name: "a".repeat(81) }).name).toBe("too_long");
    expect(validate({ ...good, message: "coração ".repeat(250).trimEnd() + "!" }).message).toBeUndefined();
    expect(validate({ ...good, message: "coração ".repeat(250) + "!" }).message).toBe("too_long");
  });

  it.each(["ana", "ana@", "@example.com", "ana@example", "a b@example.com", "ana@exa<mple>.com", "a@b.c"])(
    "rejects the address %s",
    (email) => expect(validate({ ...good, email }).email).toBe("email"),
  );

  it("allows two links and rejects more", () => {
    const two = "See https://a.example and www.b.example please.";
    expect(validate({ ...good, message: two }).message).toBeUndefined();
    expect(validate({ ...good, message: `${two} Also http://c.example` }).message).toBe("links");
    expect(validate({ ...good, subject: "www.x.example", message: two }).message).toBe("links");
  });

  it("rejects messages that aren't words", () => {
    expect(validate({ ...good, message: "1234567890 !!!" }).message).toBe("gibberish");
    expect(validate({ ...good, message: "Hello aaaaaaaaaaaaaaaa" }).message).toBe("gibberish");
  });
});
