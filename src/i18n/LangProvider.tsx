"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { say } from "@/lib/announce";
import { emit } from "@/motion/bus";
import { pathOf, type Lang } from "./locales";
import { t } from "./messages";
import { applyLang, saveLang } from "./swap";

type LangState = { lang: Lang; switchLang: (next: Lang) => void };

const InitialLangContext = createContext<Lang>("en");
const LangContext = createContext<LangState | null>(null);

export function LangProvider({ lang: initialLang, children }: { lang: Lang; children: ReactNode }) {
  const [lang, setLang] = useState(initialLang);

  const switchLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      saveLang(next);
      history.replaceState(history.state, "", pathOf(next) + location.search + location.hash);
      applyLang(next, true);
      setLang(next);
      emit("lang", next);
      say(t("ui.lang.status", next));
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, switchLang }), [lang, switchLang]);
  return (
    <InitialLangContext value={initialLang}>
      <LangContext value={value}>{children}</LangContext>
    </InitialLangContext>
  );
}

export function useLang(): LangState {
  const state = useContext(LangContext);
  if (!state) throw new Error("useLang must be used inside LangProvider");
  return state;
}

export function useInitialLang(): Lang {
  return useContext(InitialLangContext);
}
