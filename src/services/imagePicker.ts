import {
  launchCamera,
  launchImageLibrary,
  type ImageLibraryOptions,
} from 'react-native-image-picker';
import type { Language } from '../i18n';
import { checkAndRequest } from './permissions';
const options: ImageLibraryOptions = {
  mediaType: 'photo',
  maxHeight: 1024,
  maxWidth: 1024,
  quality: 0.8,
  selectionLimit: 1,
};
export async function pickImage(
  source: 'camera' | 'gallery',
  language?: Language,
) {
  if (source === 'camera') {
    const status = await checkAndRequest('camera', language);
    if (status !== 'granted') return { kind: 'permission', status } as const;
  }
  const result = await (source === 'camera'
    ? launchCamera(options)
    : launchImageLibrary(options));
  if (result.didCancel) return { kind: 'cancelled' } as const;
  const asset = result.assets?.[0];
  if (result.errorCode || !asset?.uri)
    throw new Error(result.errorCode ?? 'Missing image URI');
  return { kind: 'selected', asset, uri: asset.uri } as const;
}
