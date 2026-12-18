import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

export function Checkbox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors } = useTheme();
  const backgroundColor = value ? colors.primary : 'transparent';
  return (
    <Pressable
      style={styles.row}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
    >
      <View
        style={[
          styles.check,
          {
            borderColor: colors.primary,
            backgroundColor,
          },
        ]}
      >
        {value && <Check color={colors.onPrimary} size={15} />}
      </View>
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

export function SwitchRow({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      <Switch
        accessibilityLabel={label}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
      />
    </View>
  );
}

export function Options<T extends string>({
  format = (item: T) => item,
  values,
  selected,
  onChange,
}: {
  format?: (item: T) => string;
  values: readonly T[];
  selected: T;
  onChange: (item: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.options}>
      {values.map(value => {
        const active = value === selected;
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(value)}
            style={[
              styles.chip,
              { backgroundColor: active ? colors.primary : colors.surfaceAlt },
            ]}
          >
            <AppText variant="label" tone={active ? 'onPrimary' : 'text'}>
              {format(value)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    gap: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: { flex: 1 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.round,
    paddingHorizontal: spacing.md,
  },
});
