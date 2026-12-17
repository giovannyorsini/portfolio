export const FIELDS = ["name", "email", "subject", "message"] as const;
export type Field = (typeof FIELDS)[number];
export type FieldError = "required" | "too_short" | "too_long" | "email" | "links" | "gibberish";
export type Errors = Partial<Record<Field, FieldError>>;
export type ContactLang = "en" | "pt";
export type ContactInput = Record<Field, string> & { lang: ContactLang };

export const LIMITS: Record<Field, { min: number; max: number }> = {
  name: { min: 1, max: 80 },
  email: { min: 3, max: 254 },
  subject: { min: 3, max: 120 },
  message: { min: 10, max: 2000 },
};
export const MAX_LINKS = 2;
// Humans never see this field; a bot that fills it gets a fake success.
export const HONEYPOT = "website";

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const LINE_BREAKS = /[\r\n\t\u2028\u2029\u0085]+/g;
const EMAIL = /^[^\s@<>()[\]",;:\\]+@[^\s@<>()[\]",;:\\]+\.[^\s@<>()[\]",;:\\]{2,}$/;
const LINK = /\bhttps?:\/\/|\bwww\./gi;
const LETTER = /\p{L}/u;
const REPEATED = /(.)\1{11,}/u;

// Strips line breaks and control characters so the value is safe in email headers.
export function singleLine(value: string): string {
  return value.normalize("NFC").replace(LINE_BREAKS, " ").replace(CONTROL, "").replace(/\s+/g, " ").trim();
}

export function multiLine(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL, "")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

export function normalize(raw: Partial<Record<string, unknown>>): ContactInput {
  const text = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string) : "");
  return {
    name: singleLine(text("name")),
    email: singleLine(text("email")).toLowerCase(),
    subject: singleLine(text("subject")),
    message: multiLine(text("message")),
    lang: raw.lang === "pt" ? "pt" : "en",
  };
}

function checkLength(field: Field, value: string): FieldError | undefined {
  const { min, max } = LIMITS[field];
  const length = Array.from(value).length;
  if (!length) return "required";
  if (length < min) return "too_short";
  if (length > max) return "too_long";
  return undefined;
}

export function validate(input: ContactInput): Errors {
  const errors: Errors = {};
  for (const field of FIELDS) {
    const problem = checkLength(field, input[field]);
    if (problem) errors[field] = problem;
  }
  if (!errors.email && !EMAIL.test(input.email)) errors.email = "email";
  if (!errors.message) {
    const links = (input.message.match(LINK)?.length ?? 0) + (input.subject.match(LINK)?.length ?? 0);
    if (links > MAX_LINKS) errors.message = "links";
    else if (!LETTER.test(input.message) || REPEATED.test(input.message)) errors.message = "gibberish";
  }
  return errors;
}

export function hasErrors(errors: Errors): boolean {
  return Object.keys(errors).length > 0;
}
