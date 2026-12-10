import { describe, expect, it } from "vitest";
import { DEFAULT_FROM, readConfig } from "./config";

const FULL = { CONTACT_SECRET: "s", CONTACT_TO: "me@example.com", RESEND_API_KEY: "re_123" };

describe("readConfig", () => {
  it("is ready with a secret, a recipient and an API key, using the test sender by default", () => {
    expect(readConfig(FULL)).toEqual({
      ready: true,
      dryRun: false,
      secret: "s",
      to: "me@example.com",
      from: DEFAULT_FROM,
      apiKey: "re_123",
    });
    expect(readConfig({ ...FULL, CONTACT_FROM: "Portfolio <contact@example.com>" })).toMatchObject({
      from: "Portfolio <contact@example.com>",
    });
  });

  it("names what is missing instead of throwing", () => {
    expect(readConfig({ ...FULL, CONTACT_SECRET: " " })).toEqual({ ready: false, reason: "missing_secret" });
    expect(readConfig({ ...FULL, CONTACT_TO: "" })).toEqual({ ready: false, reason: "missing_recipient" });
    expect(readConfig({ ...FULL, RESEND_API_KEY: undefined })).toEqual({
      ready: false,
      reason: "missing_api_key",
    });
  });

  it("needs no API key or secret in dry-run mode", () => {
    expect(readConfig({ CONTACT_DRY_RUN: "1", CONTACT_TO: "me@example.com" })).toMatchObject({
      ready: true,
      dryRun: true,
      apiKey: "",
    });
  });
});
