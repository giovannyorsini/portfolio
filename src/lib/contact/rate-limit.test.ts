import { describe, expect, it } from "vitest";
import { createLimiter } from "./rate-limit";
describe("rate limiter", () => {
  it("allows the limit within a window, then blocks until it ends", () => {
    const limit = createLimiter(2, 60_000);
    expect(limit("a", 0)).toEqual({ ok: true });
    expect(limit("a", 1_000)).toEqual({ ok: true });
    expect(limit("a", 2_000)).toEqual({ ok: false, retryAfter: 58 });
    expect(limit("b", 2_000)).toEqual({ ok: true });
    expect(limit("a", 60_000)).toEqual({ ok: true });
  });
  it("keeps its memory bounded", () => {
    const limit = createLimiter(1, 60_000);
    for (let i = 0; i < 6_000; i++) limit(`ip-${i}`, 0);
    expect(limit("ip-0", 1)).toEqual({ ok: true });
  });
});
