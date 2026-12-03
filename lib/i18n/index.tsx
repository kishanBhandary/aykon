"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en, type TranslationDict } from "./en";
import { kn } from "./kn";

export type Language = "en" | "kn";

type LanguageContextValue = {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  pick: (enText: string, knText: string) => string;
  t: TranslationDict;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  pick: (enText) => enText,
  t: en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang] = useState<Language>("en");

  const setLang = () => {};
  const toggleLang = () => {};
  const t = en;
  const pick = (enText: string) => enText;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, pick, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
