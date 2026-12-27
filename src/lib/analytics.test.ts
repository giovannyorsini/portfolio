import { describe, expect, it } from "vitest";
import { analyticsEnabled } from "./analytics";

describe("analyticsEnabled", () => {
  it("runs on the production deployment", () => {
    expect(analyticsEnabled("production")).toBe(true);
  });

  it.each(["preview", "development", "", undefined])("stays off for %s", (env) => {
    expect(analyticsEnabled(env)).toBe(false);
  });
});
