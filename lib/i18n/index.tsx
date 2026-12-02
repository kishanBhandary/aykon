"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en, type TranslationDict } from "./en";
import { kn } from "./kn";

export type Language = "en" | "kn";

type LanguageContextValue = {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationDict;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("aykon_lang");
    if (saved === "kn" || saved === "en") {
      setLangState(saved);
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    window.localStorage.setItem("aykon_lang", next);
    document.cookie = `aykon_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "kn" : "en");
  };

  const t = lang === "kn" ? kn : en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
