import { readConfig, type ContactConfig } from "./config";
import type { Deps } from "./handler";
import { createLimiter } from "./rate-limit";
import { dryRunSender, resendSender } from "./resend";
const limiter = createLimiter(5, 10 * 60 * 1000);
const sender = (config: Extract<ContactConfig, { ready: true }>) =>
  config.dryRun ? dryRunSender : resendSender(config.apiKey);
export function serverDeps(): Deps {
  return { config: readConfig(), sender, limiter };
}
