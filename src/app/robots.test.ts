import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";

describe("robots", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("lets crawlers in on the production deployment", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(robots().rules).toEqual({ userAgent: "*", allow: "/" });
  });

  it.each(["preview", "development", ""])("keeps a %s build out of search", (env) => {
    vi.stubEnv("VERCEL_ENV", env);
    vi.stubEnv("SEO_INDEXABLE", "");
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
  });

  it("always points at the sitemap", () => {
    expect(robots().sitemap).toMatch(/^https?:\/\/.+\/sitemap\.xml$/);
  });
});
