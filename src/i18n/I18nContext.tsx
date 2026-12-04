import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { bn } from './bn';
import { en } from './en';
import type { LocaleCode, TranslationDictionary } from './types';

interface I18nContextValue {
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
  t: TranslationDictionary;
}

const dictionaries: Record<LocaleCode, TranslationDictionary> = { en, bn };

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

const STORAGE_KEY = 'cc_locale';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: LocaleCode) => {
    setLocaleState(next);
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: dictionaries[locale] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return ctx;
}
