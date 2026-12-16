import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import type { Appearance } from '../types/models';

const onboardingKey = 'starter:onboarded';
const appearanceKey = 'starter:appearance';
const storage = createAsyncStorage('starter-preferences');

export async function readPreferences() {
  const [onboarded, appearance] = await Promise.all([
    storage.getItem(onboardingKey),
    storage.getItem(appearanceKey),
  ]);
  return {
    onboarded: onboarded === 'true',
    appearance: (appearance === 'light' || appearance === 'dark'
      ? appearance
      : 'system') as Appearance,
  };
}

export const saveOnboarding = () => storage.setItem(onboardingKey, 'true');
export const saveAppearance = (value: Appearance) =>
  storage.setItem(appearanceKey, value);
