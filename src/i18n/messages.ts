import messages from "./messages.json";
import type { Lang } from "./locales";
import { plain } from "./render";

export type I18nKey = keyof typeof messages;

export const MESSAGES: Record<I18nKey, Record<Lang, string>> = messages;

export function message(key: I18nKey, lang: Lang): string {
  return MESSAGES[key][lang];
}

export function t(key: I18nKey, lang: Lang): string {
  return plain(message(key, lang));
}

export function isI18nKey(key: string): key is I18nKey {
  return Object.hasOwn(MESSAGES, key);
}
