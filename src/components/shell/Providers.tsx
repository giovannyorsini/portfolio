"use client";

import { useEffect, type ReactNode } from "react";
import { LangProvider } from "@/i18n/LangProvider";
import type { Lang } from "@/i18n/locales";
import { watchReducedMotion } from "@/motion/reduced";

export function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => watchReducedMotion(), []);
  return <LangProvider lang={lang}>{children}</LangProvider>;
}
