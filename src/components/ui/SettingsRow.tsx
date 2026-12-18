import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import { useLanguage } from '../../i18n';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import type { LucideIcon } from 'lucide-react-native';
import { spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

export function SettingsRow({
  icon: Icon,
  label,
  onPress,
  trailing,
  tone = 'default',
  last = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  trailing?: ReactNode;
  tone?: 'default' | 'danger';
  last?: boolean;
}) {
  const { direction } = useLanguage();
  const DirectionIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  const { colors } = useTheme();
  const tint = tone === 'danger' ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
        pressed && onPress && styles.pressed,
      ]}
    >
      <Icon size={20} color={tint} />
      <AppText style={[styles.label, { color: tint }]}>{label}</AppText>
      {trailing ??
        (onPress && <DirectionIcon size={18} color={colors.muted} />)}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: { flex: 1, fontSize: 16 },
  pressed: { opacity: 0.6 },
});
