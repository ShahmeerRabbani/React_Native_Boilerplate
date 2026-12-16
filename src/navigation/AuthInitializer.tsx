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
  const dispatch = useAppDispatch();
  const phase = useAppSelector(state => state.auth.phase);
  const [restore] = authApi.useRestoreMutation();
  const [error, setError] = useState<unknown>();
  const bootstrap = useCallback(async () => {
    setError(undefined);
    try {
      const prefs = await readPreferences();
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
  if (phase !== 'initializing') return children;
  return (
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
  );
}
