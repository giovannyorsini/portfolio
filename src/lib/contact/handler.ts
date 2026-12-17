import { createHash } from "node:crypto";
import type { ContactConfig } from "./config";
import { buildMail } from "./email";
import { HONEYPOT, hasErrors, normalize, validate, type Errors } from "./fields";
import type { Limiter } from "./rate-limit";
import type { Sender } from "./resend";
import { checkToken, issueToken } from "./token";
export const MAX_BODY_BYTES = 4 * 1024;
export type ContactError =
  | "forbidden"
  | "unsupported"
  | "too_large"
  | "bad_request"
  | "token"
  | "invalid"
  | "rate_limited"
  | "unavailable"
  | "send_failed";
export type ContactResponse = { ok: true } | { ok: false; error: ContactError; fields?: Errors };
export type Deps = {
  config: ContactConfig;
  sender: (config: Extract<ContactConfig, { ready: true }>) => Sender;
  limiter: Limiter;
  now?: () => number;
};
const NO_STORE = { "Cache-Control": "no-store" };
function json(
  status: number,
  body: ContactResponse | { token: string },
  headers: Record<string, string> = {},
) {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}
function fail(
  status: number,
  error: ContactError,
  init: { fields?: Errors; headers?: Record<string, string> } = {},
) {
  return json(status, { ok: false, error, ...(init.fields && { fields: init.fields }) }, init.headers);
}
function crossSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  return !!site && site !== "same-origin";
}
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || crossSite(request)) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}
async function readCapped(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
function parse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
export function handleToken(request: Request, deps: Deps): Response {
  if (crossSite(request)) return fail(403, "forbidden");
  if (!deps.config.ready) return fail(503, "unavailable");
  return json(200, { token: issueToken(deps.config.secret, (deps.now ?? Date.now)()) });
}
// Checks run cheapest first, so junk is rejected before any real work.
export async function handleContact(request: Request, deps: Deps): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  if (!sameOrigin(request)) return fail(403, "forbidden");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return fail(415, "unsupported");
  const text = await readCapped(request);
  if (text === null) return fail(413, "too_large");
  const raw = parse(text);
  if (!raw) return fail(400, "bad_request");
  if (typeof raw[HONEYPOT] === "string" && raw[HONEYPOT] !== "") return json(200, { ok: true });
  const { config } = deps;
  if (!config.ready) {
    console.warn(`[contact] disabled: ${config.reason}`);
    return fail(503, "unavailable");
  }
  if (checkToken(raw.token, config.secret, now) !== "ok") return fail(400, "token");
  const limit = deps.limiter(clientIp(request), now);
  if (!limit.ok) return fail(429, "rate_limited", { headers: { "Retry-After": String(limit.retryAfter) } });
  const input = normalize(raw);
  const errors = validate(input);
  if (hasErrors(errors)) return fail(400, "invalid", { fields: errors });
  const key = createHash("sha256").update(String(raw.token)).digest("base64url");
  const result = await deps.sender(config)(buildMail(input, config), `contact-${key}`);
  if (result.ok) return json(200, { ok: true });
  console.warn(`[contact] send failed with status ${result.status}`);
  return result.status === 429
    ? fail(429, "rate_limited", { headers: { "Retry-After": "60" } })
    : fail(502, "send_failed");
}
