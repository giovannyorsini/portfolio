import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { HTML_LANG, ROUTE_LOCALES, isRouteLocale, langOf } from "@/i18n/locales";
import "@/styles/fonts.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return ROUTE_LOCALES.map((lang) => ({ lang }));
}

type Props = { children: ReactNode; params: Promise<{ lang: string }> };

export default async function LangLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isRouteLocale(lang)) notFound();
  return (
    <html lang={HTML_LANG[langOf(lang)]}>
      <body>{children}</body>
    </html>
  );
}
