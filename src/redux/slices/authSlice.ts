import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Challenge, Session } from '../../types/models';

type AuthState = {
  generation: number;
  notice?: string;
} & (
  | {
      phase: 'initializing' | 'unauthenticated';
      accessToken?: undefined;
      challenge?: undefined;
    }
  | { phase: Session['phase']; accessToken: string; challenge?: Challenge }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState: { phase: 'initializing', generation: 0 } as AuthState,
  reducers: {
    setSession(
      state,
      { payload }: PayloadAction<Omit<Session, 'refreshToken'>>,
    ) {
      return { ...payload, generation: state.generation };
    },
    setGuest(state) {
      return { phase: 'unauthenticated', generation: state.generation + 1 };
    },
    setSessionExpired(state) {
      return {
        phase: 'unauthenticated',
        generation: state.generation + 1,
        notice: 'Your session expired. Please sign in again.',
      };
    },
    setChallenge(state, { payload }: PayloadAction<Challenge>) {
      if (state.phase === 'unverified') state.challenge = payload;
    },
    finishProfile(state) {
      if (state.phase === 'profile_incomplete')
        state.phase = 'registration_success';
    },
    acknowledgeRegistration(state) {
      if (state.phase === 'registration_success') state.phase = 'authenticated';
    },
  },
});
export const {
  setSession,
  setGuest,
  setSessionExpired,
  setChallenge,
  finishProfile,
  acknowledgeRegistration,
} = authSlice.actions;
