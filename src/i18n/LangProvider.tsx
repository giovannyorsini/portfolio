"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Lang } from "./locales";

type LangState = { lang: Lang; initialLang: Lang; setLang: (lang: Lang) => void };

const LangContext = createContext<LangState | null>(null);

export function LangProvider({ lang: initialLang, children }: { lang: Lang; children: ReactNode }) {
  const [lang, setLang] = useState(initialLang);
  return <LangContext value={{ lang, initialLang, setLang }}>{children}</LangContext>;
}

export function useLang(): LangState {
  const state = useContext(LangContext);
  if (!state) throw new Error("useLang must be used inside LangProvider");
  return state;
}
