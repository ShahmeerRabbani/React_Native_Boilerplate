import { LanguageProvider, type Language } from '../i18n';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { AppHeader } from '../components/ui/AppHeader';
import { ErrorState } from '../components/ui/Feedback';
import { ScreenSkeleton } from '../components/ui/Skeleton';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { setAppearance, setOnboarded } from '../redux/slices/appSlice';
import { authApi } from '../services/authApi';
import { readPreferences } from '../storage/preferences';

export function AuthInitializer({ children }: { children: ReactNode }) {
  const [initial, setInitial] = useState<Language>('en');
  const dispatch = useAppDispatch();
  const phase = useAppSelector(state => state.auth.phase);
  const [restore] = authApi.useRestoreMutation();
  const [error, setError] = useState<unknown>();
  const bootstrap = useCallback(async () => {
    setError(undefined);
    try {
      const prefs = await readPreferences();
      setInitial(prefs.language);
      dispatch(setAppearance(prefs.appearance));
      // In dev, always replay onboarding on reload so it stays easy to
      // check; __DEV__ is false in release builds, where this is skipped.
      dispatch(setOnboarded(__DEV__ ? false : prefs.onboarded));
      await restore().unwrap();
    } catch (failure) {
      setError(failure);
    }
  }, [dispatch, restore]);
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);
  return (
    <LanguageProvider key={initial} initial={initial}>
      {phase !== 'initializing' ? (
        children
      ) : (
        <ScreenWrapper>
          {error ? (
            <>
              <AppHeader title="NativeTemplate" />
              <ErrorState error={error} retry={bootstrap} />
            </>
          ) : (
            <ScreenSkeleton kind="home" />
          )}
        </ScreenWrapper>
      )}
    </LanguageProvider>
  );
}
