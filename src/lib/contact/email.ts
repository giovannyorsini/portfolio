import type { ContactInput } from "./fields";

export type Mail = { from: string; to: string; replyTo: string; subject: string; text: string };

const LANGUAGE = { en: "English (en)", pt: "Portuguese (pt-BR)" } as const;

// Plain text only, so nothing the visitor writes renders as HTML.
export function buildMail(input: ContactInput, route: { from: string; to: string }): Mail {
  const text = [
    "New message from the portfolio contact form.",
    "",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Language: ${LANGUAGE[input.lang]}`,
    `Subject: ${input.subject}`,
    "",
    "Message:",
    input.message,
    "",
    "--",
    `Reply to this email to answer ${input.name} directly.`,
  ].join("\n");
  return {
    from: route.from,
    to: route.to,
    replyTo: input.email,
    subject: `[Portfolio] ${input.subject}`,
    text,
  };
}
