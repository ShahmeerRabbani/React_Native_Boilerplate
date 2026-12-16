import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Apple from 'lucide-react-native/icons/apple';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

export type SocialProvider = 'google' | 'facebook' | 'apple';

function defaultHandler(provider: SocialProvider) {
  const label = provider[0].toUpperCase() + provider.slice(1);
  Alert.alert(
    label + ' sign-in',
    'Not wired up in this boilerplate yet. Connect a provider in src/services/authApi.ts.',
  );
}

export function SocialRow({
  onSelect,
}: {
  onSelect?: (provider: SocialProvider) => void;
}) {
  const { colors } = useTheme();
  const handlers: {
    provider: SocialProvider;
    label: string;
    content: string;
  }[] = [
    { provider: 'google', label: 'Continue with Google', content: 'G' },
    { provider: 'facebook', label: 'Continue with Facebook', content: 'f' },
    { provider: 'apple', label: 'Continue with Apple', content: '' },
  ];
  return (
    <View style={styles.row}>
      {handlers.map(({ provider, label, content }) => (
        <Pressable
          key={provider}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => (onSelect ?? defaultHandler)(provider)}
          style={({ pressed }) => [
            styles.circle,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed && styles.pressed,
          ]}
        >
          {provider === 'apple' ? (
            <Apple size={20} color={colors.text} />
          ) : (
            <AppText variant="section" style={{ color: colors.text }}>
              {content}
            </AppText>
          )}
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: radius.round,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
});
