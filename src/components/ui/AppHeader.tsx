import { Pressable, StyleSheet, View } from 'react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Layers3 from 'lucide-react-native/icons/layers-3';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

export function AppHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={[styles.mark, { backgroundColor: colors.surfaceAlt }]}
        >
          <ArrowLeft size={22} color={colors.primary} />
        </Pressable>
      ) : (
        <View style={[styles.mark, { backgroundColor: colors.surfaceAlt }]}>
          <Layers3 size={22} color={colors.primary} />
        </View>
      )}
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {!!subtitle && <AppText tone="muted">{subtitle}</AppText>}
    </View>
  );
}
const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  mark: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
});
