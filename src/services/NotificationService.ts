import { Platform } from 'react-native';
import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  EventType,
  type Notification,
} from '@notifee/react-native';
import flags from '../../notifications.json';

// Keep native Firebase out of the startup path for unconfigured templates.
const enabled = Platform.OS === 'ios' ? flags.ios : flags.android;
const fcm: typeof import('@react-native-firebase/messaging') | undefined =
  enabled ? require('@react-native-firebase/messaging') : undefined;
type Data = NonNullable<Notification['data']>;
type Message = {
  notification?: { title?: string; body?: string };
  data?: Data;
};
type Callbacks = {
  onPress: (data: Data) => void;
  onMessage: () => void;
  onToken?: (token: string) => void;
  onError: () => void;
};
let channel: Promise<string> | undefined;
function getChannel() {
  if (Platform.OS !== 'android') return undefined;
  channel ??= notifee
    .createChannel({
      id: 'default',
      name: 'Notifications',
      importance: AndroidImportance.HIGH,
    })
    .catch(error => {
      channel = undefined;
      throw error;
    });
  return channel;
}
export async function requestNotificationPermission() {
  try {
    const { authorizationStatus } = await notifee.requestPermission();
    return (
      authorizationStatus === AuthorizationStatus.AUTHORIZED ||
      authorizationStatus === AuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}
export async function getFCMToken() {
  if (!fcm) return null;
  const instance = fcm.getMessaging();
  if (
    Platform.OS === 'ios' &&
    !fcm.isDeviceRegisteredForRemoteMessages(instance)
  )
    await fcm.registerDeviceForRemoteMessages(instance);
  await fcm.setAutoInitEnabled(instance, true);
  return fcm.getToken(instance);
}
export async function displayNotification({ notification, data }: Message) {
  const title =
    notification?.title ??
    (typeof data?.title === 'string' ? data.title : 'Notification');
  const body =
    notification?.body ?? (typeof data?.body === 'string' ? data.body : '');
  const channelId = await getChannel();
  return notifee.displayNotification({
    title,
    body,
    data,
    android: channelId
      ? {
          channelId,
          smallIcon: 'ic_notification',
          pressAction: { id: 'default' },
        }
      : undefined,
    ios: {
      foregroundPresentationOptions: { banner: true, list: true, sound: true },
    },
  });
}

let active: Callbacks | undefined;
let pending: Data | undefined;
let registered = false;
let acceptEarlyTap = true;
let generation = 0;
const cleanup: Array<() => void> = [];
let deletion = Promise.resolve();
let registration: Promise<string | null> | undefined;

function handleTap(data?: Data) {
  if (!data) return;
  if (active) active.onPress(data);
  else if (acceptEarlyTap) pending = data;
}
export function setupBackgroundMessageHandler() {
  if (registered) return;
  registered = true;
  // iOS can emit PRESS before React has restored the session.
  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) handleTap(detail.notification?.data);
  });
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) handleTap(detail.notification?.data);
  });
  if (fcm) {
    // The OS presents notification payloads in the background. Avoid a second banner.
    fcm.setBackgroundMessageHandler(fcm.getMessaging(), async () => {});
  }
}
export async function checkInitialNotification() {
  const local =
    Platform.OS === 'android' ? await notifee.getInitialNotification() : null;
  if (local?.notification.data) return local.notification.data;
  return fcm
    ? (await fcm.getInitialNotification(fcm.getMessaging()))?.data
    : undefined;
}
export function teardownNotifications() {
  generation++;
  active = undefined;
  acceptEarlyTap = false;
  cleanup.splice(0).forEach(remove => remove());
}
export async function initNotifications(callbacks: Callbacks) {
  teardownNotifications();
  acceptEarlyTap = true;
  const current = generation;
  await deletion;
  if (current !== generation) return;
  if (!(await requestNotificationPermission())) {
    if (current === generation) {
      acceptEarlyTap = false;
      pending = undefined;
      callbacks.onError();
    }
    return;
  }
  if (current !== generation) return;
  try {
    await getChannel();
    if (current !== generation) return;
    if (fcm) {
      const instance = fcm.getMessaging();
      cleanup.push(
        fcm.onMessage(instance, async message => {
          if (current !== generation) return;
          callbacks.onMessage();
          await displayNotification(message).catch(callbacks.onError);
        }),
      );
      cleanup.push(
        fcm.onNotificationOpenedApp(instance, message => {
          if (current === generation) handleTap(message.data);
        }),
      );
      cleanup.push(
        fcm.onTokenRefresh(instance, token => {
          if (current === generation) callbacks.onToken?.(token);
        }),
      );
    }
    const initial = await checkInitialNotification().catch(() => {
      callbacks.onError();
      return undefined;
    });
    if (current !== generation) return;
    active = callbacks;
    const tap = pending ?? initial;
    pending = undefined;
    if (tap) callbacks.onPress(tap);
    const tokenRequest = getFCMToken();
    registration = tokenRequest;
    const token = await tokenRequest.finally(() => {
      if (registration === tokenRequest) registration = undefined;
    });
    if (current === generation && token) callbacks.onToken?.(token);
  } catch {
    if (current === generation) callbacks.onError();
  }
}
export function clearNotificationsOnLogout() {
  teardownNotifications();
  pending = undefined;
  const registering = registration;
  registration = undefined;
  const clear = async () => {
    await registering?.catch(() => null);
    await Promise.all([
      notifee.cancelAllNotifications(),
      fcm &&
        fcm
          .setAutoInitEnabled(fcm.getMessaging(), false)
          .finally(() => fcm.deleteToken(fcm.getMessaging())),
    ]);
  };
  const result = deletion.then(clear);
  deletion = result.catch(() => {});
  return result;
}
