import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { Appearance } from '../types/models';

import type { Language } from '../i18n';
export const saveLanguage = (value: Language) =>
  storage.setItem('starter:language', value);
function parseLanguage(value: string | null): Language {
  return value === 'es' || value === 'fr' || value === 'ar' ? value : 'en';
}
const onboardingKey = 'starter:onboarded';
const appearanceKey = 'starter:appearance';
const storage = createAsyncStorage('starter-preferences');

export async function readPreferences() {
  const [onboarded, appearance, language] = await Promise.all([
    storage.getItem(onboardingKey),
    storage.getItem(appearanceKey),
    storage.getItem('starter:language'),
  ]);
  return {
    language: parseLanguage(language),
    onboarded: onboarded === 'true',
    appearance: (appearance === 'light' || appearance === 'dark'
      ? appearance
      : 'system') as Appearance,
  };
}

export const saveOnboarding = () => storage.setItem(onboardingKey, 'true');
export const saveAppearance = (value: Appearance) =>
  storage.setItem(appearanceKey, value);
