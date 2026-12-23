/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { DICT_EN } from "../lib/i18n/dictEn";
import { DICT_ID } from "../lib/i18n/dictId";
import {
  translateText,
  translateInfo,
  translateEducation,
  translateProject,
  translateExperience,
  translateSkillCategory,
  translateCertification,
} from "../lib/translations";

export {
  translateText,
  translateInfo,
  translateEducation,
  translateProject,
  translateExperience,
  translateSkillCategory,
  translateCertification,
};

export const TRANSLATIONS = {
  en: DICT_EN,
  id: DICT_ID,
};

const LanguageContext = createContext(null);

// Global language state defaulting to English for international clients
export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem("app_language");
      return saved === "id" ? "id" : "en";
    } catch {
      return "en";
    }
  });

  const setLanguage = useCallback((lang) => {
    const validLang = lang === "id" ? "id" : "en";
    setLanguageState(validLang);
    try {
      localStorage.setItem("app_language", validLang);
      document.documentElement.lang = validLang;
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = prev === "en" ? "id" : "en";
      try {
        localStorage.setItem("app_language", next);
        document.documentElement.lang = next;
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch {
      // Ignore DOM attribute failures
    }
  }, [language]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (
        e.key === "app_language" &&
        (e.newValue === "en" || e.newValue === "id")
      ) {
        setLanguageState(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const t = useMemo(() => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    return (key, fallback = "") => dict[key] || fallback || key;
  }, [language]);

  const tText = useCallback(
    (text) => (language === "en" ? translateText(text, "en") : text),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t,
      tText,
    }),
    [language, setLanguage, toggleLanguage, t, tText]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: "en",
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: (key, fallback = "") => TRANSLATIONS.en[key] || fallback || key,
      tText: (text) => translateText(text, "en"),
    };
  }
  return context;
}
