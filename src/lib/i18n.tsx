"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { de } from "./de";

export type Lang = "en" | "de";
const KEY = "ur_lang";

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (s: string, vars?: Record<string, string | number>) => string }
const LangContext = createContext<Ctx>({ lang: "en", setLang: () => undefined, t: s => s });

/** Texts are written in English; `de` maps them to German. English is the default. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  // rendered in the browser only (see providers.tsx), so localStorage is available here
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem(KEY) === "de" ? "de" : "en"));
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem(KEY, l); setLangState(l); };
  const t = useCallback(
    (s: string, vars?: Record<string, string | number>) => {
      let out = lang === "de" ? de[s] ?? s : s;
      if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
      return out;
    },
    [lang]
  );
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);
