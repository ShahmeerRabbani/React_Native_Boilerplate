import { normalizeOTP } from '../src/components/ui/OTPInput';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { check, request, RESULTS } from 'react-native-permissions';
import { translate } from '../src/i18n';
import { resources } from '../src/i18n/i18n';
import { readPreferences, saveLanguage } from '../src/storage/preferences';
import Toast from 'react-native-toast-message';
import { showSuccess, showError, showInfo, toast } from '../src/services/toast';
import { pickImage } from '../src/services/imagePicker';
import { profileSchema } from '../src/pages/auth/validation';
import { apiConfig } from '../src/config/api';

beforeEach(() => jest.clearAllMocks());
test('locales cover the catalog and persist', async () => {
  expect(translate('en', 'Home')).toBe('Home');
  expect(translate('fr', 'Home')).toBe('Accueil');
  expect(translate('es', 'Home')).toBe('Inicio');
  for (const locale of Object.values(resources)) {
    expect(Object.keys(locale).sort()).toEqual(
      Object.keys(resources.en).sort(),
    );
    for (const [key, value] of Object.entries(locale)) {
      expect(value.trim()).toBeTruthy();
      expect(value.match(/\{\w+\}/g)?.sort()).toEqual(
        key.match(/\{\w+\}/g)?.sort(),
      );
    }
  }
  for (const value of Object.values(resources.ar)) {
    expect(value).toMatch(/[ء-ي]/);
  }
  await saveLanguage('fr');
  expect((await readPreferences()).language).toBe('fr');
  await saveLanguage('en');
});
test('toast helpers support default titles, custom titles and dismissal', () => {
  const show = jest.spyOn(Toast, 'show').mockImplementation(() => {});
  const hide = jest.spyOn(Toast, 'hide').mockImplementation(() => {});
  try {
    showSuccess('Saved');
    showError('Failed', 'Upload');
    showInfo('Ready');
    expect(show.mock.calls).toEqual([
      [{ type: 'success', text1: 'Success', text2: 'Saved' }],
      [{ type: 'error', text1: 'Upload', text2: 'Failed' }],
      [{ type: 'info', text1: 'Info', text2: 'Ready' }],
    ]);
    toast.dismiss();
    expect(hide).toHaveBeenCalledTimes(1);
  } finally {
    show.mockRestore();
    hide.mockRestore();
  }
});
test('gallery cancellation leaves permissions untouched', async () => {
  jest.mocked(launchImageLibrary).mockResolvedValueOnce({ didCancel: true });
  expect(await pickImage('gallery')).toEqual({ kind: 'cancelled' });
  expect(check).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});
test('blocked camera never launches or requests again', async () => {
  jest.mocked(check).mockResolvedValueOnce(RESULTS.BLOCKED);
  expect(await pickImage('camera')).toEqual({
    kind: 'permission',
    status: 'blocked',
  });
  expect(request).not.toHaveBeenCalled();
  expect(launchCamera).not.toHaveBeenCalled();
});
test('request camera only when denied and launch after grant', async () => {
  jest.mocked(check).mockResolvedValueOnce(RESULTS.DENIED);
  jest.mocked(request).mockResolvedValueOnce(RESULTS.GRANTED);
  jest
    .mocked(launchCamera)
    .mockResolvedValueOnce({ assets: [{ uri: 'file:///photo.jpg' }] });
  expect(await pickImage('camera')).toMatchObject({
    kind: 'selected',
    uri: 'file:///photo.jpg',
  });
  expect(request).toHaveBeenCalledTimes(1);
});
test('picker rejects missing assets', async () => {
  jest.mocked(launchImageLibrary).mockResolvedValueOnce({});
  await expect(pickImage('gallery')).rejects.toThrow();
});
test('local avatar URIs are limited to mock mode', () => {
  const input = { name: 'Demo', phone: '', avatar: 'file:///photo.jpg' };
  const mode = apiConfig.mode;
  try {
    apiConfig.mode = 'mock';
    expect(profileSchema.safeParse(input).success).toBe(true);
    apiConfig.mode = 'live';
    expect(profileSchema.safeParse(input).success).toBe(false);
  } finally {
    apiConfig.mode = mode;
  }
});

test('Arabic OTP digits are normalized in input order', () => {
  expect(normalizeOTP('١٢٣ ٤٥٦')).toBe('123456');
  expect(normalizeOTP('۱۲۳-۴۵۶۷')).toBe('123456');
});
