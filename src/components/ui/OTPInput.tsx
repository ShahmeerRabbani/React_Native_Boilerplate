import { Platform, StyleSheet } from 'react-native';
import { AppInput } from './AppInput';

import { useLanguage } from '../../i18n';
export function normalizeOTP(text: string) {
  return text
    .replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) % 16))
    .replace(/\D/g, '')
    .slice(0, 6);
}
export function OTPInput({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
}) {
  const { t } = useLanguage();
  return (
    <AppInput
      label={t('Six-digit code')}
      value={value}
      onChangeText={text => onChange(normalizeOTP(text))}
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : 'none'}
      onSubmitEditing={onSubmit}
      style={styles.code}
    />
  );
}
const styles = StyleSheet.create({
  code: { direction: 'ltr', textAlign: 'left', fontSize: 23, letterSpacing: 8 },
});
