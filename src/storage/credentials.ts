import { Mutex } from 'async-mutex';
import * as Keychain from 'react-native-keychain';
import { apiConfig } from '../config/api';

const options = { service: 'com.nativetemplate.session.' + apiConfig.mode };
const writes = new Mutex();

async function readRecord() {
  const record = await Keychain.getGenericPassword(options);
  return record ? record.password : null;
}

export const readCredential = () => writes.runExclusive(readRecord);

export function writeCredential(token: string, isCurrent: () => boolean) {
  return writes.runExclusive(async () => {
    if (!isCurrent()) return false;
    const result = await Keychain.setGenericPassword('session', token, {
      ...options,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    if (!result) throw new Error('Secure credential storage is unavailable.');
    return isCurrent();
  });
}

export function clearCredential() {
  return writes.runExclusive(async () => {
    if (!(await readRecord())) return;
    if (!(await Keychain.resetGenericPassword(options))) {
      throw new Error('Could not clear the stored session.');
    }
  });
}
