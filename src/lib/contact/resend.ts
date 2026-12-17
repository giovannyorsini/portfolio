import type { Mail } from "./email";

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;

export type SendResult = { ok: true } | { ok: false; status: number };
export type Sender = (mail: Mail, idempotencyKey: string) => Promise<SendResult>;

// Plain fetch against the HTTP API, so there is no SDK dependency.
export function resendSender(apiKey: string, fetcher: typeof fetch = fetch): Sender {
  return async (mail, idempotencyKey) => {
    try {
      const res = await fetcher(ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          from: mail.from,
          to: [mail.to],
          reply_to: mail.replyTo,
          subject: mail.subject,
          text: mail.text,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      return res.ok ? { ok: true } : { ok: false, status: res.status };
    } catch {
      return { ok: false, status: 0 };
    }
  };
}

export const dryRunSender: Sender = async () => ({ ok: true });
