import { useLanguage } from '../../i18n';
import { useState, type ComponentProps, type ComponentType } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

type IconComponent = ComponentType<{ size?: number; color?: string }>;

export type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  password?: boolean;
  icon?: IconComponent;
  showLabel?: boolean;
  ref?: ComponentProps<typeof TextInput>['ref'];
};
export function AppInput({
  label,
  error,
  hint,
  password,
  icon: Icon,
  showLabel = false,
  style,
  ref,
  editable = true,
  placeholder,
  ...props
}: AppInputProps) {
  const { t, direction } = useLanguage();
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? colors.danger
    : focused
    ? colors.primary
    : 'transparent';
  const VisibilityIcon = visible ? EyeOff : Eye;
  return (
    <View style={styles.field}>
      {showLabel && <AppText variant="label">{label}</AppText>}
      <View
        style={[
          styles.inputRow,
          focused || error ? styles.inputRowThick : styles.inputRowThin,
          {
            backgroundColor: editable ? colors.surface : colors.surfaceAlt,
            borderColor,
          },
          !editable && styles.inputRowDisabled,
        ]}
      >
        {Icon && (
          <View style={styles.leadingIcon}>
            <Icon size={19} color={focused ? colors.primary : colors.muted} />
          </View>
        )}
        <TextInput
          {...props}
          ref={ref}
          editable={editable}
          accessibilityLabel={label}
          placeholder={placeholder ?? (showLabel ? undefined : label)}
          placeholderTextColor={colors.muted}
          secureTextEntry={password && !visible}
          onFocus={event => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[
            styles.input,
            styles[direction],
            {
              color: editable ? colors.text : colors.muted,
            },
            !!Icon && styles.inputWithIcon,
            style,
          ]}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              visible ? t('Hide password') : t('Show password')
            }
            hitSlop={8}
            onPress={() => setVisible(!visible)}
            style={({ pressed }) => [
              styles.visibility,
              pressed && styles.visibilityPressed,
            ]}
          >
            <VisibilityIcon size={19} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {!!error && (
        <AppText
          variant="caption"
          tone="danger"
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      )}
      {!error && !!hint && (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  rtl: { textAlign: 'right' },
  ltr: { textAlign: 'left' },
  field: { gap: spacing.xs },
  inputRow: {
    borderRadius: radius.round,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputRowThin: { borderWidth: 1 },
  inputRowThick: { borderWidth: 1.5 },
  inputRowDisabled: { opacity: 0.6 },
  leadingIcon: {
    paddingStart: spacing.md,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    fontSize: 16,
  },
  inputWithIcon: {
    paddingStart: spacing.sm,
  },
  visibility: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.round,
  },
  visibilityPressed: {
    opacity: 0.6,
  },
});
