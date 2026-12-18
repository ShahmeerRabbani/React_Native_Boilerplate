import { createContext, useContext, useState, type ReactNode } from 'react';
import { saveLanguage } from '../storage/preferences';
import { resources, fallbackLanguage } from './i18n';
export type Language = keyof typeof resources;
export const languageCodes = ['en', 'es', 'fr', 'ar'] as const;
export const languageNames: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  ar: 'العربية',
};
export type Message = keyof typeof resources.en;
export function translate(language: Language, key: Message) {
  return resources[language][key] ?? resources[fallbackLanguage][key];
}
const Locale = createContext<{
  language: Language;
  changeLanguage: (value: Language) => Promise<void>;
} | null>(null);
export function LanguageProvider({
  initial,
  children,
}: {
  initial: Language;
  children: ReactNode;
}) {
  const [language, setLanguage] = useState(initial);
  async function changeLanguage(value: Language) {
    await saveLanguage(value);
    setLanguage(value);
  }
  return (
    <Locale.Provider value={{ language, changeLanguage }}>
      {children}
    </Locale.Provider>
  );
}
export function useLanguage() {
  const state = useContext(Locale);
  if (!state) throw new Error('LanguageProvider missing');
  return {
    ...state,
    direction: state.language === 'ar' ? ('rtl' as const) : ('ltr' as const),
    localize: (text: string) =>
      Object.prototype.hasOwnProperty.call(resources.en, text)
        ? translate(state.language, text as Message)
        : text,
    t: (key: Message) => translate(state.language, key),
  };
}
