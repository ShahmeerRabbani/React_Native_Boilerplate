import { useLanguage } from '../../i18n';
import { StyleSheet, View } from 'react-native';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Inbox from 'lucide-react-native/icons/inbox';
import WifiOff from 'lucide-react-native/icons/wifi-off';
import { errorMessage } from '../../api/baseQuery';
import { useAppSelector } from '../../redux/hooks';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppButton } from './AppButton';
import { AppCard } from './AppCard';
import { AppText } from './AppText';

export function InlineFeedback({
  message,
  type = 'error',
}: {
  message?: string;
  type?: 'error' | 'success';
}) {
  return message ? (
    <AppText
      tone={type === 'error' ? 'danger' : 'success'}
      accessibilityLiveRegion="polite"
    >
      {message}
    </AppText>
  ) : null;
}

export function EmptyState({
  title = 'Nothing here yet',
  message,
}: {
  title?: string;
  message: string;
}) {
  const { colors } = useTheme();
  return (
    <AppCard>
      <Inbox color={colors.primary} size={23} />
      <AppText variant="section">{title}</AppText>
      <AppText tone="muted">{message}</AppText>
    </AppCard>
  );
}

export function ErrorState({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  return (
    <AppCard>
      <CircleAlert color={colors.danger} size={23} />
      <AppText variant="section">{t('Couldn’t load this')}</AppText>
      <InlineFeedback message={errorMessage(error)} />
      {retry && (
        <AppButton title={t('Try again')} variant="outline" onPress={retry} />
      )}
    </AppCard>
  );
}

export function OfflineBanner() {
  const online = useAppSelector(state => state.app.online);
  const { t } = useLanguage();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View
      style={[styles.banner, { backgroundColor: colors.surfaceAlt }]}
      accessibilityLiveRegion="polite"
    >
      <WifiOff size={16} color={colors.primary} />
      <AppText variant="caption" tone="primary">
        {t('You’re offline. Saved content may still be visible.')}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
});
