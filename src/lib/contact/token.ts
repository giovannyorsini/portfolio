import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { MAX_AGE_MS, MIN_AGE_MS } from "./timing";
const CLOCK_SKEW_MS = 5_000;

export type TokenCheck = "ok" | "too_fast" | "expired" | "invalid";

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

// Format is issuedAt.nonce.signature; the signature stops forging and backdating.
export function issueToken(secret: string, now = Date.now()): string {
  const payload = `${now.toString(36)}.${randomBytes(12).toString("base64url")}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function checkToken(token: unknown, secret: string, now = Date.now()): TokenCheck {
  if (typeof token !== "string" || token.length > 128) return "invalid";
  const parts = token.split(".");
  if (parts.length !== 3) return "invalid";
  const [time = "", nonce = "", signature = ""] = parts;
  const expected = Buffer.from(sign(`${time}.${nonce}`, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return "invalid";
  const issuedAt = parseInt(time, 36);
  if (!Number.isFinite(issuedAt) || issuedAt > now + CLOCK_SKEW_MS) return "invalid";
  const age = now - issuedAt;
  if (age < MIN_AGE_MS) return "too_fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
