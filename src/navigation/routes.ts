import type { RootState } from '../redux/store';

export function rootDestination(
  phase: RootState['auth']['phase'],
  onboarded: boolean,
) {
  switch (phase) {
    case 'initializing':
      return 'Splash';
    case 'unauthenticated':
      return onboarded ? 'Auth' : 'Onboarding';
    case 'unverified':
      return 'VerifyRegistration';
    case 'profile_incomplete':
      return 'CompleteProfile';
    case 'registration_success':
      return 'RegistrationSuccess';
    case 'authenticated':
      return 'Protected';
  }
}
