"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { t } from "@/i18n/messages";
import { say } from "@/lib/announce";
import { copyText } from "@/lib/clipboard";
const COPIED_MS = 2_000;
export function CopyEmail({ email }: { email: string }) {
  const { lang } = useLang();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!(await copyText(email))) {
      location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    say(t("contact.copied", lang));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };
  return (
    <>
      <a className="link-u mail-link" href={`mailto:${email}`}>
        {email}
      </a>
      <button
        type="button"
        className="mail-copy"
        aria-label={email + t("contact.copyHint", lang)}
        onClick={copy}
      >
        <span className="link-u">{email}</span>
      </button>
      <span className="mail-copied" aria-hidden="true" data-on={copied || undefined}>
        {t("contact.copied", lang)}
      </span>
    </>
  );
}
