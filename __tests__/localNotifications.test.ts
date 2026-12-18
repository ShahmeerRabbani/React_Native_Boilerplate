import { Platform } from 'react-native';
import notifee from '@notifee/react-native';
import {
  getFCMToken,
  displayNotification,
  checkInitialNotification,
} from '../src/services/NotificationService';

jest.mock('../notifications.json', () => ({ android: false, ios: false }));

test('unconfigured app can display a local banner without loading Firebase', async () => {
  expect(await getFCMToken()).toBeNull();
  const os = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
  try {
    Object.defineProperty(Platform, 'OS', {
      value: 'android',
      configurable: true,
    });
    const data = { screen: 'Activity' };
    await displayNotification({ notification: { title: 'Orders' }, data });
    await displayNotification({ data: { title: 'Orders' } });
    expect(notifee.createChannel).toHaveBeenCalledTimes(1);
    expect(notifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Orders',
        data,
        android: expect.objectContaining({
          channelId: 'default',
          pressAction: { id: 'default' },
        }),
      }),
    );
    jest
      .mocked(notifee.getInitialNotification)
      .mockResolvedValueOnce({
        notification: { data },
        pressAction: { id: 'default' },
      });
    expect(await checkInitialNotification()).toEqual(data);
  } finally {
    Object.defineProperty(Platform, 'OS', os);
  }
});
