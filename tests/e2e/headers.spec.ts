import { expect, test } from "@playwright/test";

test("pages carry the security headers", async ({ request }) => {
  for (const path of ["/", "/pt-br"]) {
    const headers = (await request.get(path, { headers: { "accept-language": "en" } })).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("geolocation=()");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test("self-hosted fonts are cached for a year", async ({ request }) => {
  const res = await request.get("/fonts/archivo-latin.woff2");
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
});
