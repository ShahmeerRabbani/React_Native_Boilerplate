import { Alert, Linking, Platform } from 'react-native';
import {
  check,
  request,
  openSettings,
  PERMISSIONS,
  RESULTS,
} from 'react-native-permissions';
import {
  checkCameraPermission,
  requestCameraPermission,
  requestGalleryPermission,
  requestVoicePermissions,
  requestStorageWritePermission,
  permissionManager,
} from '../src/services/permissions';

beforeEach(() => {
  jest.clearAllMocks();
});
afterEach(() => jest.restoreAllMocks());

test('limited library access needs no prompt', async () => {
  jest.mocked(check).mockResolvedValueOnce(RESULTS.LIMITED);
  expect(await requestGalleryPermission()).toBe(true);
  expect(check).toHaveBeenCalledWith(PERMISSIONS.IOS.PHOTO_LIBRARY);
  expect(request).not.toHaveBeenCalled();
});
test('voice stops if microphone permission is denied', async () => {
  jest.mocked(check).mockResolvedValueOnce(RESULTS.DENIED);
  jest.mocked(request).mockResolvedValueOnce(RESULTS.DENIED);
  expect(await requestVoicePermissions()).toBe(false);
  expect(check).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith(PERMISSIONS.IOS.MICROPHONE);
});
test('voice checks speech after microphone on iOS', async () => {
  jest
    .mocked(check)
    .mockResolvedValueOnce(RESULTS.GRANTED)
    .mockResolvedValueOnce(RESULTS.GRANTED);
  expect(await requestVoicePermissions()).toBe(true);
  expect(jest.mocked(check).mock.calls).toEqual([
    [PERMISSIONS.IOS.MICROPHONE],
    [PERMISSIONS.IOS.SPEECH_RECOGNITION],
  ]);
});
test('blocked after request shows a localized settings prompt', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.mocked(check).mockResolvedValueOnce(RESULTS.DENIED);
  jest.mocked(request).mockResolvedValueOnce(RESULTS.BLOCKED);
  expect(await requestCameraPermission('fr')).toBe(false);
  expect(alert).toHaveBeenCalledTimes(1);
  expect(alert.mock.calls[0][2]?.[1].text).toBe('Ouvrir les réglages');
});
test('native check failures and unavailable devices skip the prompt', async () => {
  jest
    .mocked(check)
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce(RESULTS.UNAVAILABLE);
  expect(await checkCameraPermission()).toBe('unavailable');
  expect(await requestCameraPermission()).toBe(false);
  expect(request).not.toHaveBeenCalled();
});
test('settings fallback uses Linking', async () => {
  jest.mocked(openSettings).mockRejectedValueOnce(new Error());
  const fallback = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  await permissionManager.openSettings();
  expect(fallback).toHaveBeenCalledTimes(1);
});
test.each([28, 29, 35])(
  'Android API %i requests only applicable permissions',
  async version => {
    const originalOS = Object.getOwnPropertyDescriptor(Platform, 'OS')!;
    const originalVersion = Object.getOwnPropertyDescriptor(
      Platform,
      'Version',
    )!;
    try {
      Object.defineProperty(Platform, 'OS', {
        value: 'android',
        configurable: true,
      });
      Object.defineProperty(Platform, 'Version', {
        value: version,
        configurable: true,
      });
      jest.mocked(check).mockResolvedValue(RESULTS.GRANTED);
      expect(await requestGalleryPermission()).toBe(true);
      expect(await requestVoicePermissions()).toBe(true);
      expect(await requestStorageWritePermission()).toBe(true);
      expect(check).toHaveBeenCalledWith(PERMISSIONS.ANDROID.RECORD_AUDIO);
      expect(check).toHaveBeenCalledTimes(version === 28 ? 2 : 1);
      if (version === 28)
        expect(check).toHaveBeenCalledWith(
          PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE,
        );
    } finally {
      Object.defineProperty(Platform, 'OS', originalOS);
      Object.defineProperty(Platform, 'Version', originalVersion);
    }
  },
);
