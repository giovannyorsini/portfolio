"use client";
import { useRef, useState, useSyncExternalStore, type FormEvent, type InputHTMLAttributes } from "react";
import { useLang } from "@/i18n/LangProvider";
import type { Lang } from "@/i18n/locales";
import { t, type I18nKey } from "@/i18n/messages";
import { T } from "@/i18n/T";
import { say } from "@/lib/announce";
import { contactClient, type SendResult } from "@/lib/contact/client";
import {
  FIELDS,
  HONEYPOT,
  LIMITS,
  MAX_LINKS,
  hasErrors,
  normalize,
  validate,
  type Errors,
  type Field,
  type FieldError,
} from "@/lib/contact/fields";
type Status = "idle" | "sending" | SendResult["outcome"];
const LABEL: Record<Field, I18nKey> = {
  name: "contact.f.name",
  email: "contact.f.email",
  subject: "contact.f.subject",
  message: "contact.f.message",
};
const ERROR: Record<FieldError, I18nKey> = {
  required: "contact.err.required",
  too_short: "contact.err.too_short",
  too_long: "contact.err.too_long",
  email: "contact.err.email",
  links: "contact.err.links",
  gibberish: "contact.err.gibberish",
};
const STATUS: Record<Exclude<Status, "idle">, I18nKey> = {
  sending: "contact.status.sending",
  sent: "contact.status.sent",
  invalid: "contact.status.invalid",
  rate_limited: "contact.status.rate_limited",
  unavailable: "contact.status.unavailable",
  failed: "contact.status.failed",
};
const ATTRS: Record<Exclude<Field, "message">, InputHTMLAttributes<HTMLInputElement>> = {
  name: { type: "text", autoComplete: "name" },
  email: { type: "email", autoComplete: "email", inputMode: "email", spellCheck: false },
  subject: { type: "text", autoComplete: "off" },
};
const subscribeNever = () => () => {};
const isClient = () => true;
const isServer = () => false;
function errorText(field: Field, code: FieldError, lang: Lang): string {
  const n = code === "too_short" ? LIMITS[field].min : code === "links" ? MAX_LINKS : LIMITS[field].max;
  return t(ERROR[code], lang).replace("{n}", String(n));
}
export function ContactForm() {
  const { lang } = useLang();
  const [client] = useState(contactClient);
  const hydrated = useSyncExternalStore(subscribeNever, isClient, isServer);
  const [length, setLength] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const read = () => Object.fromEntries(new FormData(formRef.current ?? undefined)) as Record<string, string>;
  const countMessage = () => setLength(Array.from(read().message ?? "").length);
  const show = (next: Status) => {
    setStatus(next);
    if (next !== "idle") say(t(STATUS[next], lang));
  };
  const focusFirst = (found: Errors) => {
    const field = FIELDS.find((f) => found[f]);
    if (field) formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };
  const change = () => {
    countMessage();
    if (!checked) return;
    const found = validate(normalize({ ...read(), lang }));
    setErrors(found);
    if (!hasErrors(found) && status === "invalid") setStatus("idle");
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const raw = read();
    const input = normalize({ ...raw, lang });
    const found = validate(input);
    setChecked(true);
    setErrors(found);
    if (hasErrors(found)) {
      show("invalid");
      focusFirst(found);
      return;
    }
    show("sending");
    const result = await client.send({ ...input, [HONEYPOT]: raw[HONEYPOT] ?? "" });
    if (result.outcome === "invalid") {
      setErrors(result.fields);
      focusFirst(result.fields);
    }
    if (result.outcome === "sent") {
      formRef.current?.reset();
      setLength(0);
      setErrors({});
      setChecked(false);
    }
    show(result.outcome);
  };
  const control = (field: Field) => {
    const describedBy = [errors[field] && `cf-${field}-err`, field === "message" && "cf-message-count"]
      .filter(Boolean)
      .join(" ");
    const props = {
      id: `cf-${field}`,
      name: field,
      className: "cf-input",
      required: true,
      maxLength: LIMITS[field].max,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": describedBy || undefined,
    };
    return field === "message" ? <textarea {...props} rows={6} /> : <input {...ATTRS[field]} {...props} />;
  };
  const field = (name: Field) => (
    <div className={`cf-field cf-${name}`}>
      <T as="label" k={LABEL[name]} className="cf-label" htmlFor={`cf-${name}`} />
      {control(name)}
      <div className="cf-foot">
        {errors[name] && (
          <p className="cf-err" id={`cf-${name}-err`}>
            {errorText(name, errors[name], lang)}
          </p>
        )}
        {name === "message" && (
          <p className="cf-count" id="cf-message-count">
            {length}/{LIMITS.message.max}
          </p>
        )}
      </div>
    </div>
  );
  return (
    <form
      ref={formRef}
      className="contact-form"
      aria-label={t("contact.form", lang)}
      noValidate
      onSubmit={submit}
      onChange={change}
      onFocus={client.prime}
    >
      <div className="cf-row">
        {field("name")}
        {field("email")}
      </div>
      {field("subject")}
      {field("message")}
      <div className="cf-hp" aria-hidden="true">
        <label htmlFor="cf-hp">Website</label>
        <input id="cf-hp" name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="cf-actions">
        <T
          as="button"
          k="contact.send"
          fx="scramble"
          type="submit"
          className="btn btn-primary contact-cta"
          aria-busy={status === "sending" || undefined}
          disabled={!hydrated}
        />
        {status !== "idle" && (
          <p
            className="cf-status"
            data-tone={status === "sent" ? "ok" : status === "sending" ? undefined : "error"}
          >
            {t(STATUS[status], lang)}
          </p>
        )}
      </div>
      <T as="p" k="contact.privacy" fx="fade" className="cf-privacy" />
    </form>
  );
}
