import { Platform, Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { radius, spacing, useTheme } from '../../theme/theme';

export function AppCard({
  children,
  style,
  onPress,
  accessibilityLabel,
}: Pick<ViewProps, 'children' | 'style' | 'accessibilityLabel'> & {
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface },
    style,
  ];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
      onPress={onPress}
    >
      {children}
    </Pressable>
  ) : (
    <View style={cardStyle}>{children}</View>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 2 },
    }),
  },
  pressed: { opacity: 0.85 },
});
