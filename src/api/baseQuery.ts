import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query';
import { z } from 'zod';
import { apiConfig } from '../config/api';
import type { RootState } from '../redux/store';
import { mockBaseQuery } from './mockBaseQuery';

export type Transport = BaseQueryFn<FetchArgs, unknown, FetchBaseQueryError>;
const liveQuery = fetchBaseQuery({
  baseUrl: apiConfig.baseUrl || 'https://invalid.local',
  timeout: 15_000,
  credentials: 'omit',
  prepareHeaders(headers, { getState }) {
    const token = (getState() as RootState).auth.accessToken;
    if (token && !headers.has('authorization'))
      headers.set('authorization', 'Bearer ' + token);
    return headers;
  },
});

export const rawQuery: Transport =
  apiConfig.mode === 'mock' ? mockBaseQuery : liveQuery;

export const apiNamespace = 'starterApi';
export const sessionResponse = z
  .object({
    phase: z.enum([
      'unverified',
      'profile_incomplete',
      'registration_success',
      'authenticated',
    ]),
    accessToken: z.string().min(1),
    refreshToken: z.string().min(1),
    challenge: z
      .object({
        id: z.string().min(1),
        expiresAt: z.number(),
        resendAt: z.number(),
      })
      .optional(),
  })
  .refine(session => session.phase !== 'unverified' || !!session.challenge);
export const invalidSession = {
  status: 'CUSTOM_ERROR' as const,
  error: 'The server returned an invalid session.',
};

export const sessionChanged = {
  status: 'CUSTOM_ERROR' as const,
  error: 'Session changed.',
};
export const storageError = {
  status: 'CUSTOM_ERROR' as const,
  error: 'Secure storage is unavailable. Please try again.',
};

export function errorMessage(error: unknown) {
  if (error && typeof error === 'object') {
    if (
      'data' in error &&
      error.data &&
      typeof error.data === 'object' &&
      'message' in error.data &&
      typeof error.data.message === 'string'
    )
      return error.data.message;
    if ('status' in error && error.status === 'FETCH_ERROR')
      return 'Could not connect. Check your connection and try again.';
    if ('error' in error && typeof error.error === 'string') return error.error;
  }
  return 'Something went wrong. Please try again.';
}
