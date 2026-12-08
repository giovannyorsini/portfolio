"use client";

import { useEffect, type ReactNode } from "react";
import { LangProvider } from "@/i18n/LangProvider";
import type { Lang } from "@/i18n/locales";
import { watchReducedMotion } from "@/motion/reduced";
import { watchOsTheme } from "@/theme/theme";

export function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    const stops = [watchReducedMotion(), watchOsTheme()];
    return () => stops.forEach((stop) => stop());
  }, []);
  return <LangProvider lang={lang}>{children}</LangProvider>;
}
