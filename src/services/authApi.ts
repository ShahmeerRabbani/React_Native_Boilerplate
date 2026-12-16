import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import { baseApi } from '../api/baseApi';
import {
  invalidSession,
  rawQuery,
  sessionChanged,
  sessionResponse,
  storageError,
  type Transport,
} from '../api/baseQuery';
import { applySession, endSession } from '../api/baseQueryWithReauth';
import { setGuest } from '../redux/slices/authSlice';
import type { RootState } from '../redux/store';
import { readCredential } from '../storage/credentials';
import type {
  Challenge,
  Identity,
  Registration,
  Session,
} from '../types/models';

type Call = (args: Parameters<Transport>[0]) => ReturnType<Transport>;
type Verify = { challengeId: string; code: string };

async function sessionRequest(
  url: string,
  body: unknown,
  api: BaseQueryApi,
  query: Call,
) {
  const generation = (api.getState() as RootState).auth.generation;
  const result = await query({ url, method: 'POST', body });
  if (result.error) return { error: result.error };
  if (api.signal.aborted) return { error: sessionChanged };
  const parsed = sessionResponse.safeParse(result.data);
  if (!parsed.success) return { error: invalidSession };
  try {
    const phase =
      url === '/auth/refresh-token' &&
      parsed.data.phase === 'registration_success'
        ? 'authenticated'
        : parsed.data.phase;
    const applied = await applySession(
      { ...parsed.data, phase },
      api,
      generation,
    );
    return applied ? { data: null } : { error: sessionChanged };
  } catch {
    return { error: storageError };
  }
}

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    sessionStatus: builder.query<Pick<Session, 'phase' | 'challenge'>, void>({
      query: () => ({ url: '/auth/session' }),
    }),
    restore: builder.mutation<null, void>({
      async queryFn(_arg, api, _extra, query) {
        try {
          const credential = await readCredential();
          if (api.signal.aborted) return { error: sessionChanged };
          if (!credential) {
            api.dispatch(setGuest());
            return { data: null };
          }
          const result = await sessionRequest(
            '/auth/refresh-token',
            { refreshToken: credential },
            api,
            query,
          );
          if (
            result.error &&
            [400, 401, 403].includes(Number(result.error.status))
          ) {
            const storageFailure = await endSession(api, true);
            return storageFailure ? { error: storageFailure } : { data: null };
          }
          return result;
        } catch {
          return { error: storageError };
        }
      },
    }),
    login: builder.mutation<null, Identity>({
      queryFn: (body, api, _extra, query) =>
        sessionRequest('/auth/login', body, api, query),
    }),
    register: builder.mutation<null, Registration>({
      queryFn: (body, api, _extra, query) =>
        sessionRequest('/auth/register', body, api, query),
    }),
    verifyRegistration: builder.mutation<null, Verify>({
      queryFn: (body, api, _extra, query) =>
        sessionRequest('/auth/verify-otp', body, api, query),
    }),
    resendOtp: builder.mutation<
      Challenge,
      { challengeId: string; purpose: 'register' | 'reset' }
    >({
      query: body => ({ url: '/auth/resend-otp', method: 'POST', body }),
    }),
    forgotPassword: builder.mutation<Challenge, { email: string }>({
      query: body => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    verifyReset: builder.mutation<{ proof: string }, Verify>({
      query: body => ({ url: '/auth/verify-reset-otp', method: 'POST', body }),
    }),
    resetPassword: builder.mutation<
      { success: boolean },
      { proof: string; password: string }
    >({
      query: body => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    logout: builder.mutation<null, void>({
      async queryFn(_arg, api) {
        const { accessToken } = (api.getState() as RootState).auth;
        const cleanup = endSession(api);
        if (accessToken) {
          await rawQuery(
            {
              url: '/auth/logout',
              method: 'POST',
              headers: { authorization: 'Bearer ' + accessToken },
            },
            api,
            {},
          );
        }
        const error = await cleanup;
        return error ? { error } : { data: null };
      },
    }),
  }),
});
