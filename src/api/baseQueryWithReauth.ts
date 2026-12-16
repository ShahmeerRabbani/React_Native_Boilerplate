import { Mutex } from 'async-mutex';
import type { BaseQueryApi, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { RootState } from '../redux/store';
import {
  setGuest,
  setSession,
  setSessionExpired,
} from '../redux/slices/authSlice';
import {
  clearCredential,
  readCredential,
  writeCredential,
} from '../storage/credentials';
import type { Session } from '../types/models';
import {
  apiNamespace,
  invalidSession,
  rawQuery,
  sessionResponse,
  sessionChanged,
  storageError,
  type Transport,
} from './baseQuery';

const refreshMutex = new Mutex();
type QueryContext = Pick<BaseQueryApi, 'getState' | 'dispatch'>;
const lastRefresh = new WeakMap<
  QueryContext['getState'],
  {
    generation: number;
    token: string;
    error?: FetchBaseQueryError;
  }
>();
const current = (api: QueryContext) => (api.getState() as RootState).auth;
const privateRoutes =
  /^\/(?:user|home|explore|activities|settings|auth\/session)(?:\/|$)/;

export async function applySession(
  session: Session,
  api: QueryContext,
  generation: number,
) {
  const valid = () => current(api).generation === generation;
  if (await writeCredential(session.refreshToken, valid)) {
    const { phase, accessToken, challenge } = session;
    api.dispatch(
      setSession({ phase, accessToken, ...(challenge && { challenge }) }),
    );
    return true;
  }
  return false;
}

export async function endSession(api: QueryContext, expired = false) {
  const cleanup = clearCredential();
  api.dispatch(expired ? setSessionExpired() : setGuest());
  // Keep the API reducer independent of the transport's initialization order.
  api.dispatch({ type: apiNamespace + '/resetApiState' });
  try {
    await cleanup;
    return undefined;
  } catch {
    return storageError;
  }
}

export const baseQueryWithReauth: Transport = async (
  request,
  api,
  extraOptions,
) => {
  const { generation } = current(api);
  const stillCurrent = () =>
    current(api).generation === generation && !api.signal.aborted;
  const isPrivate = privateRoutes.test(request.url);
  if (isPrivate) await refreshMutex.waitForUnlock();
  if (!stillCurrent()) return { error: sessionChanged };
  const token = current(api).accessToken;
  const priorRefresh = lastRefresh.get(api.getState);
  let result = await rawQuery(request, api, extraOptions);
  if (!stillCurrent()) return { error: sessionChanged };
  if (!isPrivate || !token || result.error?.status !== 401) return result;

  let refreshError: FetchBaseQueryError | undefined;
  await refreshMutex.runExclusive(async () => {
    if (!stillCurrent() || current(api).accessToken !== token) return;
    const previous = lastRefresh.get(api.getState);
    if (
      previous &&
      previous !== priorRefresh &&
      previous.token === token &&
      previous.generation === generation
    ) {
      refreshError = previous.error;
      return;
    }
    try {
      const refreshToken = await readCredential();
      if (!stillCurrent()) return;
      if (!refreshToken) {
        refreshError = await endSession(api, true);
        return;
      }
      // One caller cancelling must not cancel a refresh needed by the rest of the session.
      const signal = new AbortController().signal;
      const refresh = await rawQuery(
        { url: '/auth/refresh-token', method: 'POST', body: { refreshToken } },
        { ...api, signal },
        extraOptions,
      );
      if (current(api).generation !== generation) return;
      if (refresh.error) {
        refreshError = refresh.error;
        if ([400, 401, 403].includes(Number(refresh.error.status))) {
          refreshError = (await endSession(api, true)) ?? refreshError;
        }
      } else {
        const parsed = sessionResponse.safeParse(refresh.data);
        if (!parsed.success) {
          refreshError = invalidSession;
        } else {
          const phase =
            current(api).phase === 'registration_success' &&
            parsed.data.phase === 'authenticated'
              ? 'registration_success'
              : parsed.data.phase;
          await applySession({ ...parsed.data, phase }, api, generation);
        }
      }
    } catch {
      refreshError = storageError;
    } finally {
      lastRefresh.set(api.getState, { generation, token, error: refreshError });
    }
  });
  if (refreshError) return { error: refreshError };
  if (!stillCurrent()) return { error: sessionChanged };
  if (current(api).accessToken !== token)
    result = await rawQuery(request, api, extraOptions);
  return stillCurrent() ? result : { error: sessionChanged };
};
