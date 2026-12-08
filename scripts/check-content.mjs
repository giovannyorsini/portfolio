import { readFileSync } from "node:fs";

const PLACEHOLDER = "[PT pending]";
const messages = JSON.parse(readFileSync(new URL("../src/i18n/messages.json", import.meta.url), "utf8"));
const pending = Object.entries(messages).filter(([, v]) =>
  [v.en, v.pt].some((s) => !s || s.includes(PLACEHOLDER)),
);

if (pending.length) {
  console.error(`Copy still to supply (${pending.length}):`);
  for (const [key] of pending) console.error(`  ${key}  (src/i18n/messages.json)`);
  process.exit(1);
}
console.log(`All ${Object.keys(messages).length} strings are final in both languages.`);
