export const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";
const DEV_SECRET = "dev-only-contact-secret";

export type ContactConfig =
  | { ready: true; dryRun: boolean; secret: string; to: string; from: string; apiKey: string }
  | { ready: false; reason: "missing_secret" | "missing_recipient" | "missing_api_key" };

type Env = Partial<Record<string, string | undefined>>;

// A missing value disables the form instead of failing the build.
export function readConfig(env: Env = process.env): ContactConfig {
  const dryRun = env.CONTACT_DRY_RUN === "1";
  const secret = env.CONTACT_SECRET?.trim() || (dryRun ? DEV_SECRET : "");
  const to = env.CONTACT_TO?.trim() ?? "";
  const from = env.CONTACT_FROM?.trim() || DEFAULT_FROM;
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  if (!secret) return { ready: false, reason: "missing_secret" };
  if (!to) return { ready: false, reason: "missing_recipient" };
  if (!apiKey && !dryRun) return { ready: false, reason: "missing_api_key" };
  return { ready: true, dryRun, secret, to, from, apiKey };
}
