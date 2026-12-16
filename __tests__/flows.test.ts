import { baseApi } from '../src/api/baseApi';
import { apiConfig } from '../src/config/api';
import * as mockHandlers from '../src/data/mocks/handlers';
import {
  demoEmail,
  demoOtp,
  demoPassword,
  resetMockDatabase,
  sessions,
} from '../src/data/mocks/mockDatabase';
import { rootDestination } from '../src/navigation/routes';
import { setOnline } from '../src/redux/slices/appSlice';
import {
  acknowledgeRegistration,
  finishProfile,
} from '../src/redux/slices/authSlice';
import { createAppStore } from '../src/redux/store';
import { authApi } from '../src/services/authApi';
import { exploreApi } from '../src/services/exploreApi';
import { homeApi } from '../src/services/homeApi';
import { userApi } from '../src/services/userApi';
import { clearCredential, readCredential } from '../src/storage/credentials';
import { readPreferences, saveOnboarding } from '../src/storage/preferences';

let store: ReturnType<typeof createAppStore>;

beforeEach(async () => {
  await clearCredential();
  resetMockDatabase();
  apiConfig.mockDelayMs = 0;
  apiConfig.scenario = 'normal';
  store = createAppStore();
});

afterEach(() => {
  store.dispatch(baseApi.util.resetApiState());
  jest.restoreAllMocks();
});

const login = () =>
  store
    .dispatch(
      authApi.endpoints.login.initiate({
        email: demoEmail,
        password: demoPassword,
      }),
    )
    .unwrap();

test('derives guarded routes and persists onboarding completion', async () => {
  expect(rootDestination('initializing', true)).toBe('Splash');
  expect(rootDestination('unauthenticated', false)).toBe('Onboarding');
  await saveOnboarding();
  expect(
    rootDestination('unauthenticated', (await readPreferences()).onboarded),
  ).toBe('Auth');
  expect(rootDestination('profile_incomplete', true)).toBe('CompleteProfile');
  expect(rootDestination('authenticated', false)).toBe('Protected');
});

test('registers, rejects wrong codes, completes the profile and consumes success', async () => {
  await store
    .dispatch(
      authApi.endpoints.register.initiate({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test1234',
        consent: true,
      }),
    )
    .unwrap();
  const pending = store.getState().auth;
  expect(pending.phase).toBe('unverified');
  const challengeId = pending.challenge!.id;
  await expect(
    store
      .dispatch(
        authApi.endpoints.verifyRegistration.initiate({
          challengeId,
          code: '000000',
        }),
      )
      .unwrap(),
  ).rejects.toMatchObject({ status: 400 });
  await store
    .dispatch(
      authApi.endpoints.verifyRegistration.initiate({
        challengeId,
        code: demoOtp,
      }),
    )
    .unwrap();
  expect(store.getState().auth.phase).toBe('profile_incomplete');
  await expect(
    store.dispatch(homeApi.endpoints.home.initiate()).unwrap(),
  ).rejects.toMatchObject({ status: 403 });
  await store
    .dispatch(
      userApi.endpoints.updateProfile.initiate({
        name: 'Updated User',
        avatar: '1',
      }),
    )
    .unwrap();
  store.dispatch(finishProfile());
  expect(rootDestination(store.getState().auth.phase, true)).toBe(
    'RegistrationSuccess',
  );
  store.dispatch(acknowledgeRegistration());
  expect(store.getState().auth.phase).toBe('authenticated');
  expect(
    await store.dispatch(userApi.endpoints.profile.initiate()).unwrap(),
  ).toMatchObject({ name: 'Updated User' });
});

test('logs in and restores a returning session, while an offline restart stays guarded', async () => {
  await login();
  expect(store.getState().auth.phase).toBe('authenticated');
  const fresh = createAppStore();
  resetMockDatabase();
  fresh.dispatch(setOnline(false));
  await expect(
    fresh.dispatch(authApi.endpoints.restore.initiate()).unwrap(),
  ).rejects.toMatchObject({ status: 'FETCH_ERROR' });
  expect(fresh.getState().auth.phase).toBe('initializing');
  fresh.dispatch(setOnline(true));
  await fresh.dispatch(authApi.endpoints.restore.initiate()).unwrap();
  expect(fresh.getState().auth.phase).toBe('authenticated');
  fresh.dispatch(baseApi.util.resetApiState());
});

test('requires reset proof, enforces OTP expiry, and updates the password', async () => {
  const request = () =>
    store
      .dispatch(authApi.endpoints.forgotPassword.initiate({ email: demoEmail }))
      .unwrap();
  const first = await request();
  const now = Date.now();
  jest.spyOn(Date, 'now').mockReturnValue(first.expiresAt + 1);
  const verify = (challengeId: string) =>
    store
      .dispatch(
        authApi.endpoints.verifyReset.initiate({ challengeId, code: demoOtp }),
      )
      .unwrap();
  await expect(verify(first.id)).rejects.toMatchObject({ status: 400 });
  jest.spyOn(Date, 'now').mockReturnValue(now);
  await expect(
    store
      .dispatch(
        authApi.endpoints.resetPassword.initiate({
          proof: 'invalid',
          password: 'Changed123',
        }),
      )
      .unwrap(),
  ).rejects.toMatchObject({ status: 400 });
  const { proof } = await verify((await request()).id);
  await store
    .dispatch(
      authApi.endpoints.resetPassword.initiate({
        proof,
        password: 'Changed123',
      }),
    )
    .unwrap();
  await expect(login()).rejects.toMatchObject({ status: 401 });
  await store
    .dispatch(
      authApi.endpoints.login.initiate({
        email: demoEmail,
        password: 'Changed123',
      }),
    )
    .unwrap();
  expect(store.getState().auth.phase).toBe('authenticated');
});

test('invalidates the profile cache after a profile update and handles empty and failed feeds', async () => {
  await login();
  const get = store.dispatch(userApi.endpoints.profile.initiate());
  expect((await get.unwrap()).name).toBe('Demo User');
  await store
    .dispatch(userApi.endpoints.updateProfile.initiate({ name: 'New Name' }))
    .unwrap();
  await Promise.all(store.dispatch(baseApi.util.getRunningQueriesThunk()));
  expect(userApi.endpoints.profile.select()(store.getState()).data?.name).toBe(
    'New Name',
  );
  apiConfig.scenario = 'empty';
  const results = await store
    .dispatch(
      exploreApi.endpoints.explore.initiate({ search: '', category: 'All' }),
    )
    .unwrap();
  expect(results.pages[0]).toEqual({ items: [], nextPage: null });
  apiConfig.scenario = 'server-error';
  await expect(
    store.dispatch(homeApi.endpoints.home.initiate()).unwrap(),
  ).rejects.toMatchObject({ status: 500 });
  get.unsubscribe();
});

test('refreshes once for concurrent 401 responses and retries both requests', async () => {
  const spy = jest.spyOn(mockHandlers, 'handleMockRequest');
  await login();
  sessions.get(store.getState().auth.accessToken!)!.expiresAt = 0;
  await Promise.all([
    store.dispatch(homeApi.endpoints.home.initiate()).unwrap(),
    store.dispatch(userApi.endpoints.profile.initiate()).unwrap(),
  ]);
  expect(
    spy.mock.calls.filter(([request]) => request.url === '/auth/refresh-token'),
  ).toHaveLength(1);
});

test('invalid refresh expires the session and clears its secure credential', async () => {
  await login();
  sessions.get(store.getState().auth.accessToken!)!.expiresAt = 0;
  apiConfig.scenario = 'expired-refresh';
  await expect(
    store.dispatch(homeApi.endpoints.home.initiate()).unwrap(),
  ).rejects.toMatchObject({ name: 'AbortError' });
  expect(store.getState().auth.phase).toBe('unauthenticated');
  expect(await readCredential()).toBeNull();
});

test('ignores a late refresh after logout and clears private cached data', async () => {
  await login();
  await store.dispatch(userApi.endpoints.profile.initiate()).unwrap();
  sessions.get(store.getState().auth.accessToken!)!.expiresAt = 0;
  let release!: () => void;
  let started!: () => void;
  const refreshStarted = new Promise<void>(resolve => {
    started = resolve;
  });
  const hold = new Promise<void>(resolve => {
    release = resolve;
  });
  const handle = mockHandlers.handleMockRequest;
  jest
    .spyOn(mockHandlers, 'handleMockRequest')
    .mockImplementation(async (...args) => {
      if (args[0].url !== '/auth/refresh-token') return handle(...args);
      const result = await handle(...args);
      started();
      await hold;
      return result;
    });
  const pending = store.dispatch(homeApi.endpoints.home.initiate());
  await refreshStarted;
  await store.dispatch(authApi.endpoints.logout.initiate()).unwrap();
  release();
  await pending;
  expect(store.getState().auth.phase).toBe('unauthenticated');
  expect(await readCredential()).toBeNull();
  expect(
    userApi.endpoints.profile.select()(store.getState()).data,
  ).toBeUndefined();
});

test('shares a transient refresh failure without signing out and allows a later retry', async () => {
  await login();
  sessions.get(store.getState().auth.accessToken!)!.expiresAt = 0;
  const handle = mockHandlers.handleMockRequest;
  const spy = jest
    .spyOn(mockHandlers, 'handleMockRequest')
    .mockImplementation((...args) =>
      args[0].url === '/auth/refresh-token'
        ? Promise.resolve({
            error: {
              status: 500,
              data: { message: 'Temporarily unavailable' },
            },
          })
        : handle(...args),
    );
  const first = store.dispatch(homeApi.endpoints.home.initiate()).unwrap();
  const second = store.dispatch(userApi.endpoints.profile.initiate()).unwrap();
  await expect(Promise.allSettled([first, second])).resolves.toEqual([
    expect.objectContaining({
      status: 'rejected',
      reason: expect.objectContaining({ status: 500 }),
    }),
    expect.objectContaining({
      status: 'rejected',
      reason: expect.objectContaining({ status: 500 }),
    }),
  ]);
  expect(
    spy.mock.calls.filter(([request]) => request.url === '/auth/refresh-token'),
  ).toHaveLength(1);
  expect(store.getState().auth.phase).toBe('authenticated');
  spy.mockRestore();
  await expect(
    store
      .dispatch(
        homeApi.endpoints.home.initiate(undefined, { forceRefetch: true }),
      )
      .unwrap(),
  ).resolves.toHaveProperty('banner');
});
