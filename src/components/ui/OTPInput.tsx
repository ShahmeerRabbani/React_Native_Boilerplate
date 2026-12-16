import { Platform, StyleSheet } from 'react-native';
import { AppInput } from './AppInput';

export function OTPInput({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
}) {
  return (
    <AppInput
      label="Six-digit code"
      value={value}
      onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 6))}
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : 'none'}
      onSubmitEditing={onSubmit}
      style={styles.code}
    />
  );
}
const styles = StyleSheet.create({ code: { fontSize: 23, letterSpacing: 8 } });
