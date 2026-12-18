import notifee, { AuthorizationStatus, EventType } from '@notifee/react-native';
import * as messaging from '@react-native-firebase/messaging';
import { notificationRoute } from '../src/navigation/notificationRoute';
import {
  setupBackgroundMessageHandler,
  initNotifications,
  clearNotificationsOnLogout,
  teardownNotifications,
} from '../src/services/NotificationService';

jest.mock('../notifications.json', () => ({ android: true, ios: true }));
jest.mock('@react-native-firebase/messaging', () => ({
  getMessaging: jest.fn(() => ({})),
  isDeviceRegisteredForRemoteMessages: jest.fn(() => true),
  setAutoInitEnabled: jest.fn(async () => {}),
  getToken: jest.fn(async () => 'fixture'),
  deleteToken: jest.fn(async () => {}),
  onMessage: jest.fn(() => jest.fn()),
  onTokenRefresh: jest.fn(() => jest.fn()),
  onNotificationOpenedApp: jest.fn(() => jest.fn()),
  getInitialNotification: jest.fn(async () => null),
  setBackgroundMessageHandler: jest.fn(),
}));
const callbacks = {
  onPress: jest.fn(),
  onToken: jest.fn(),
  onMessage: jest.fn(),
  onError: jest.fn(),
};
beforeEach(() => jest.clearAllMocks());
afterEach(() => teardownNotifications());
test('entry registration is idempotent and early taps wait for the authenticated consumer', async () => {
  setupBackgroundMessageHandler();
  setupBackgroundMessageHandler();
  expect(messaging.setBackgroundMessageHandler).toHaveBeenCalledTimes(1);
  const press = jest.mocked(notifee.onForegroundEvent).mock.calls[0][0];
  press({
    type: EventType.PRESS,
    detail: { notification: { data: { screen: 'Home' } } },
  });
  expect(callbacks.onPress).not.toHaveBeenCalled();
  await initNotifications(callbacks);
  expect(callbacks.onPress).toHaveBeenCalledWith({ screen: 'Home' });
});
test('denied permission skips listeners and token', async () => {
  const settings = await notifee.getNotificationSettings();
  jest.mocked(notifee.requestPermission).mockResolvedValueOnce({
    ...settings,
    authorizationStatus: AuthorizationStatus.DENIED,
  });
  await initNotifications(callbacks);
  expect(callbacks.onError).toHaveBeenCalled();
  expect(messaging.getToken).not.toHaveBeenCalled();
  expect(messaging.onMessage).not.toHaveBeenCalled();
});
test('foreground banner preserves routing data, refreshes activity and rotates tokens', async () => {
  await initNotifications(callbacks);
  expect(callbacks.onToken).toHaveBeenCalledWith('fixture');
  const receive = jest.mocked(messaging.onMessage).mock.calls[0][1];
  await receive({
    fcmOptions: {},
    data: { title: 'Hi', body: 'Ready', screen: 'Activity' },
  });
  expect(callbacks.onMessage).toHaveBeenCalledTimes(1);
  expect(notifee.displayNotification).toHaveBeenCalledWith(
    expect.objectContaining({
      title: 'Hi',
      body: 'Ready',
      data: expect.objectContaining({ screen: 'Activity' }),
    }),
  );
  jest.mocked(messaging.onTokenRefresh).mock.calls[0][1]('rotated');
  expect(callbacks.onToken).toHaveBeenLastCalledWith('rotated');
});
test('cold and resumed taps are delivered and logout detaches listeners', async () => {
  jest
    .mocked(messaging.getInitialNotification)
    .mockResolvedValueOnce({ fcmOptions: {}, data: { screen: 'Settings' } });
  await initNotifications(callbacks);
  expect(callbacks.onPress).toHaveBeenCalledWith({ screen: 'Settings' });
  jest
    .mocked(messaging.onNotificationOpenedApp)
    .mock.calls[0][1]({ fcmOptions: {}, data: { screen: 'Favorite' } });
  expect(callbacks.onPress).toHaveBeenLastCalledWith({ screen: 'Favorite' });
  await clearNotificationsOnLogout();
  expect(
    jest.mocked(messaging.onMessage).mock.results[0].value,
  ).toHaveBeenCalled();
  expect(messaging.deleteToken).toHaveBeenCalledTimes(1);
  expect(notifee.cancelAllNotifications).toHaveBeenCalledTimes(1);
});
test('logout during startup prevents late listener registration', async () => {
  const task = initNotifications(callbacks);
  await clearNotificationsOnLogout();
  await task;
  expect(messaging.onMessage).not.toHaveBeenCalled();
});
test('notification routes only allow known destinations and valid item IDs', () => {
  expect(notificationRoute({ screen: 'ItemDetail', id: 'abc-123' })).toEqual({
    screen: 'ItemDetail',
    id: 'abc-123',
  });
  expect(
    notificationRoute({ screen: 'ItemDetail', id: '../other' }),
  ).toBeUndefined();
  expect(notificationRoute({ screen: 'ResetPassword' })).toBeUndefined();
  expect(notificationRoute({ screen: 'Activity', extra: 'ignored' })).toEqual({
    screen: 'Activity',
  });
});

test('reinitializing removes the old listeners and ignores stale events', async () => {
  await initNotifications(callbacks);
  const receive = jest.mocked(messaging.onMessage).mock.calls[0][1];
  const refresh = jest.mocked(messaging.onTokenRefresh).mock.calls[0][1];
  const remove = jest.mocked(messaging.onMessage).mock.results[0].value;
  await initNotifications(callbacks);
  expect(remove).toHaveBeenCalledTimes(1);
  await receive({ fcmOptions: {}, data: { title: 'old' } });
  refresh('old');
  expect(callbacks.onToken).not.toHaveBeenCalledWith('old');
  expect(notifee.displayNotification).not.toHaveBeenCalled();
});

test('logout waits for in-flight registration before deleting the token', async () => {
  let finish!: (token: string) => void;
  let started!: () => void;
  const registering = new Promise<void>(resolve => {
    started = resolve;
  });
  jest.mocked(messaging.getToken).mockImplementationOnce(
    () =>
      new Promise(resolve => {
        finish = resolve;
        started();
      }),
  );
  const init = initNotifications(callbacks);
  await registering;
  const logout = clearNotificationsOnLogout();
  expect(messaging.deleteToken).not.toHaveBeenCalled();
  finish('late-token');
  await Promise.all([init, logout]);
  expect(callbacks.onToken).not.toHaveBeenCalled();
  expect(messaging.deleteToken).toHaveBeenCalledTimes(1);
});
