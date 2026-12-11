// @vitest-environment node
import { describe, expect, it } from "vitest";
import { MAX_AGE_MS, MIN_AGE_MS } from "./timing";
import { checkToken, issueToken } from "./token";

const SECRET = "test-secret";
const T0 = 1_800_000_000_000;

describe("contact token", () => {
  it("is valid once the minimum time has passed and until it expires", () => {
    const token = issueToken(SECRET, T0);
    expect(checkToken(token, SECRET, T0 + MIN_AGE_MS)).toBe("ok");
    expect(checkToken(token, SECRET, T0 + MAX_AGE_MS)).toBe("ok");
  });

  it("flags a submission made too quickly and one made too late", () => {
    const token = issueToken(SECRET, T0);
    expect(checkToken(token, SECRET, T0 + MIN_AGE_MS - 1)).toBe("too_fast");
    expect(checkToken(token, SECRET, T0 + MAX_AGE_MS + 1)).toBe("expired");
  });

  it("is unique each time it is issued", () => {
    expect(issueToken(SECRET, T0)).not.toBe(issueToken(SECRET, T0));
  });

  it("rejects tampering, other secrets, future dates and junk", () => {
    const token = issueToken(SECRET, T0);
    const [time, nonce, signature] = token.split(".");
    const backdated = `${(T0 - 60_000).toString(36)}.${nonce}.${signature}`;
    expect(checkToken(backdated, SECRET, T0 + 10_000)).toBe("invalid");
    expect(checkToken(`${time}.other.${signature}`, SECRET, T0 + 10_000)).toBe("invalid");
    expect(checkToken(token, "another-secret", T0 + 10_000)).toBe("invalid");
    expect(checkToken(issueToken(SECRET, T0 + 60_000), SECRET, T0)).toBe("invalid");
    for (const junk of [undefined, 42, "", "a.b", "a.b.c.d", "x".repeat(200)]) {
      expect(checkToken(junk, SECRET, T0)).toBe("invalid");
    }
  });
});
