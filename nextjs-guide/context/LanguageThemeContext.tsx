// context/LanguageThemeContext.tsx
// Production-ready React Context Provider managing Language (Persian RTL / English LTR)
// and Theme (Light / Dark) states with robust localStorage persistence.

"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Theme = "light" | "dark";
type Language = "fa" | "en";

interface LanguageThemeContextType {
  theme: Theme;
  language: Language;
  isFarsi: boolean;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
}

const LanguageThemeContext = createContext<LanguageThemeContextType | undefined>(undefined);

export function LanguageThemeProvider({ children }: { children: React.ReactNode }) {
  // Initialize state with default values, which will be hydrated from localStorage on mount
  const [theme, setThemeState] = useState<Theme>("dark");
  const [language, setLanguageState] = useState<Language>("fa");

  // Read preferences on initial client-side render
  useEffect(() => {
    const storedTheme = localStorage.getItem("iran_account_theme") as Theme | null;
    const storedLang = localStorage.getItem("iran_account_lang") as Language | null;

    if (storedTheme) {
      setThemeState(storedTheme);
    } else {
      // Default to dark mode for game visual vibe
      setThemeState("dark");
    }

    if (storedLang) {
      setLanguageState(storedLang);
    }
  }, []);

  // Update HTML element attributes whenever Theme or Language changes
  useEffect(() => {
    const root = window.document.documentElement;

    // Apply dark/light class
    if (theme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }

    localStorage.setItem("iran_account_theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;

    // Apply RTL / LTR layout directions and language flags
    if (language === "fa") {
      root.setAttribute("dir", "rtl");
      root.setAttribute("lang", "fa");
    } else {
      root.setAttribute("dir", "ltr");
      root.setAttribute("lang", "en");
    }

    localStorage.setItem("iran_account_lang", language);
  }, [language]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "fa" ? "en" : "fa"));
  };

  const isFarsi = language === "fa";

  return (
    <LanguageThemeContext.Provider
      value={{
        theme,
        language,
        isFarsi,
        toggleTheme,
        toggleLanguage,
        setTheme: setThemeState,
        setLanguage: setLanguageState,
      }}
    >
      {children}
    </LanguageThemeContext.Provider>
  );
}

// Custom hook to consume the language and theme context easily
export function useLanguageTheme() {
  const context = useContext(LanguageThemeContext);
  if (context === undefined) {
    throw new Error("useLanguageTheme must be used within a LanguageThemeProvider");
  }
  return context;
}
