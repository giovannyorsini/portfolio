import type { ContactInput, Errors } from "./fields";
import type { ContactResponse } from "./handler";
import { MAX_AGE_MS, MIN_AGE_MS } from "./timing";
export type SendResult =
  | { outcome: "sent" }
  | { outcome: "invalid"; fields: Errors }
  | { outcome: "rate_limited" | "unavailable" | "failed" };
type Token = { value: string; at: number };
type Options = { fetcher?: typeof fetch; now?: () => number; wait?: (ms: number) => Promise<void> };
const AGE_MARGIN_MS = 250;
const REFRESH_AFTER_MS = MAX_AGE_MS - 10 * 60 * 1000;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
export function contactClient({
  fetcher = (...args) => fetch(...args),
  now = Date.now,
  wait = sleep,
}: Options = {}) {
  let token: Token | null = null;
  let tokenFailure: "unavailable" | "failed" = "failed";
  let pending: Promise<Token | null> | null = null;
  const fetchToken = () =>
    (pending ??= fetcher("/api/contact/token", { cache: "no-store" })
      .then(async (res) => {
        if (res.ok) return { value: String((await res.json()).token), at: now() };
        tokenFailure = res.status === 503 ? "unavailable" : "failed";
        return null;
      })
      .catch(() => {
        tokenFailure = "failed";
        return null;
      })
      .then((next) => {
        pending = null;
        token = next;
        return next;
      }));
  const aged = async (): Promise<Token | null> => {
    const current = token && now() - token.at < REFRESH_AFTER_MS ? token : await fetchToken();
    const left = current ? current.at + MIN_AGE_MS + AGE_MARGIN_MS - now() : 0;
    if (left > 0) await wait(left);
    return current;
  };
  const post = async (body: object): Promise<{ status: number; data: Partial<ContactResponse> }> => {
    try {
      const res = await fetcher("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return { status: res.status, data: await res.json().catch(() => ({})) };
    } catch {
      return { status: 0, data: {} };
    }
  };
  return {
    prime(): void {
      if (!token) void fetchToken();
    },
    async send(input: ContactInput & { website: string }): Promise<SendResult> {
      for (let attempt = 0; attempt < 2; attempt++) {
        const current = await aged();
        if (!current) return { outcome: tokenFailure };
        const { status, data } = await post({ ...input, token: current.value });
        const error = data.ok === false ? data.error : undefined;
        if (error === "token") {
          token = null;
          continue;
        }
        if (status === 200 && data.ok) {
          token = null;
          void fetchToken();
          return { outcome: "sent" };
        }
        if (error === "invalid")
          return { outcome: "invalid", fields: (data.ok === false && data.fields) || {} };
        if (status === 429) return { outcome: "rate_limited" };
        if (status === 503) return { outcome: "unavailable" };
        return { outcome: "failed" };
      }
      return { outcome: "failed" };
    },
  };
}
export type ContactClient = ReturnType<typeof contactClient>;
