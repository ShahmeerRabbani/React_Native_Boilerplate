import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query';
import { apiConfig } from '../config/api';
import { handleMockRequest } from '../data/mocks/handlers';
import type { RootState } from '../redux/store';

export function waitForMock(delay: number, signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    if (signal.aborted) {
      resolve(false);
      return;
    }
    function abort() {
      clearTimeout(timer);
      resolve(false);
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve(true);
    }, delay);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export const mockBaseQuery: BaseQueryFn<
  FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (request, api) => {
  const { app, auth } = api.getState() as RootState;
  const scenario = __DEV__ ? apiConfig.scenario : 'normal';
  if (!app.online || scenario === 'offline') {
    return { error: { status: 'FETCH_ERROR', error: 'You are offline.' } };
  }
  if (!(await waitForMock(apiConfig.mockDelayMs, api.signal))) {
    return { error: { status: 'FETCH_ERROR', error: 'Request cancelled.' } };
  }
  if (!(api.getState() as RootState).app.online) {
    return { error: { status: 'FETCH_ERROR', error: 'You are offline.' } };
  }
  if (scenario === 'server-error')
    return {
      error: {
        status: 500,
        data: { message: 'The demo server is unavailable.' },
      },
    };
  if (scenario === 'expired-refresh' && request.url === '/auth/refresh-token') {
    return {
      error: { status: 401, data: { message: 'The session expired.' } },
    };
  }
  try {
    const headers = request.headers;
    const explicit =
      headers &&
      !Array.isArray(headers) &&
      !(headers instanceof Headers) &&
      typeof headers.authorization === 'string'
        ? headers.authorization.replace(/^Bearer /, '')
        : undefined;
    return await handleMockRequest(
      request,
      explicit ?? auth.accessToken,
      scenario === 'empty',
    );
  } catch {
    return {
      error: {
        status: 500,
        data: { message: 'The demo request could not be completed.' },
      },
    };
  }
};
