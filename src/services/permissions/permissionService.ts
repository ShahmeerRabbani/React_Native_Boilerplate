import { Alert, Linking, Platform } from 'react-native';
import {
  check,
  request,
  openSettings,
  PERMISSIONS,
  RESULTS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';
import { translate, type Language, type Message } from '../../i18n';
import { toast } from '../toast';

export type { PermissionStatus };
const { IOS, ANDROID } = PERMISSIONS;
// A null entry means this workflow needs no runtime prompt on this platform.
function resolve(name: PermissionName): Permission | null {
  const ios = Platform.OS === 'ios';
  switch (name) {
    case 'camera':
      return ios ? IOS.CAMERA : ANDROID.CAMERA;
    case 'gallery':
      return ios ? IOS.PHOTO_LIBRARY : null;
    case 'microphone':
      return ios ? IOS.MICROPHONE : ANDROID.RECORD_AUDIO;
    case 'speechRecognition':
      return ios ? IOS.SPEECH_RECOGNITION : null;
    case 'storageWrite':
      return Platform.OS === 'android' && Platform.Version <= 28
        ? ANDROID.WRITE_EXTERNAL_STORAGE
        : null;
  }
}
const titles = {
  camera: 'Camera access required',
  gallery: 'Photo library access required',
  microphone: 'Microphone access required',
  speechRecognition: 'Speech recognition access required',
  storageWrite: 'Storage access required',
} satisfies Record<string, Message>;
export type PermissionName = keyof typeof titles;

async function readStatus(
  name: PermissionName,
  mode: 'check' | 'request' | 'ensure',
): Promise<PermissionStatus> {
  const permission = resolve(name);
  if (!permission) return RESULTS.GRANTED;
  try {
    if (mode === 'request') return await request(permission);
    const status = await check(permission);
    if (mode === 'ensure' && status === RESULTS.DENIED)
      return await request(permission);
    return status;
  } catch {
    return RESULTS.UNAVAILABLE;
  }
}

async function openAppSettings() {
  try {
    await openSettings('application');
  } catch {
    await Linking.openSettings();
  }
}
function showBlockedAlert(name: PermissionName, language: Language) {
  const t = (key: Message) => translate(language, key);
  Alert.alert(
    t(titles[name]),
    t('Allow access in your device settings to continue.'),
    [
      { text: t('Cancel'), style: 'cancel' },
      {
        text: t('Open settings'),
        onPress: () => {
          openAppSettings().catch(() =>
            toast.error(t('Could not open settings')),
          );
        },
      },
    ],
  );
}
export const permissionManager = {
  check: (name: PermissionName) => readStatus(name, 'check'),
  request: (name: PermissionName) => readStatus(name, 'request'),
  ensure: (name: PermissionName) => readStatus(name, 'ensure'),
  openSettings: openAppSettings,
};
export async function checkAndRequest(
  name: PermissionName,
  language: Language = 'en',
) {
  const status = await permissionManager.ensure(name);
  if (status === RESULTS.BLOCKED) showBlockedAlert(name, language);
  return status;
}
async function allowed(name: PermissionName, language?: Language) {
  const status = await checkAndRequest(name, language);
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
}
export const requestCameraPermission = (language?: Language) =>
  allowed('camera', language);
export const requestGalleryPermission = (language?: Language) =>
  allowed('gallery', language);
export const requestMicrophonePermission = (language?: Language) =>
  allowed('microphone', language);
export const requestSpeechRecognitionPermission = (language?: Language) =>
  allowed('speechRecognition', language);
export const requestStorageWritePermission = (language?: Language) =>
  allowed('storageWrite', language);
export async function requestVoicePermissions(language?: Language) {
  if (!(await requestMicrophonePermission(language))) return false;
  return requestSpeechRecognitionPermission(language);
}
export const checkCameraPermission = () => permissionManager.check('camera');
export const checkMicrophonePermission = () =>
  permissionManager.check('microphone');
