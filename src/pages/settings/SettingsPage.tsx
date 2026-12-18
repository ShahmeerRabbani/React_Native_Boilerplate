import { apiConfig } from '../../config/api';
import {
  requestNotificationPermission,
  displayNotification,
} from '../../services/NotificationService';
import { permissionManager } from '../../services/permissions';
import { toast } from '../../services/toast';
import { languageCodes, languageNames, useLanguage } from '../../i18n';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import Bell from 'lucide-react-native/icons/bell';
import FileCheck from 'lucide-react-native/icons/file-check';
import Lock from 'lucide-react-native/icons/lock';
import LogOut from 'lucide-react-native/icons/log-out';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import User from 'lucide-react-native/icons/user';
import { version } from '../../../package.json';
import { errorMessage } from '../../api/baseQuery';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppCard } from '../../components/ui/AppCard';
import { Avatar } from '../../components/ui/AppImage';
import { AppText } from '../../components/ui/AppText';
import { Options } from '../../components/ui/Controls';
import { ErrorState, InlineFeedback } from '../../components/ui/Feedback';
import { ScreenSkeleton } from '../../components/ui/Skeleton';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setAppearance } from '../../redux/slices/appSlice';
import { authApi } from '../../services/authApi';
import { settingsApi } from '../../services/settingsApi';
import { userApi } from '../../services/userApi';
import { radius, spacing, useTheme } from '../../theme/theme';
import { saveAppearance } from '../../storage/preferences';
import type { Appearance, LegalType } from '../../types/models';

export function SettingsPage({
  onEdit,
  onLegal,
}: {
  onEdit: () => void;
  onLegal: (type: LegalType) => void;
}) {
  const { t, language, changeLanguage } = useLanguage();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const appearance = useAppSelector(state => state.app.appearance);
  const profile = userApi.useProfileQuery();
  const settings = settingsApi.useSettingsQuery();
  const [update, updateResult] = settingsApi.useUpdateSettingsMutation();
  const [logout] = authApi.useLogoutMutation();
  const [requestReset] = authApi.useForgotPasswordMutation();
  const [localError, setLocalError] = useState<string>();
  const [asking, setAsking] = useState(false);
  async function changeNotifications(notifications: boolean) {
    setAsking(true);
    try {
      if (notifications && !(await requestNotificationPermission())) {
        Alert.alert(
          t('Notifications unavailable'),
          t('Allow access in your device settings to continue.'),
          [
            { text: t('Cancel'), style: 'cancel' },
            {
              text: t('Open settings'),
              onPress: () => {
                permissionManager
                  .openSettings()
                  .catch(() => toast.error(t('Could not open settings')));
              },
            },
          ],
        );
        return;
      }
      await update({ notifications });
    } finally {
      setAsking(false);
    }
  }
  async function changeAppearance(choice: Appearance) {
    setLocalError(undefined);
    try {
      await saveAppearance(choice);
      dispatch(setAppearance(choice));
    } catch {
      setLocalError(t('Could not save your appearance preference.'));
    }
  }
  function changePassword() {
    if (!profile.data) return;
    Alert.alert(
      t('Change password'),
      t('We will email a reset code to {email}.').replace(
        '{email}',
        profile.data.email,
      ),
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Send code'),
          onPress: async () => {
            try {
              await requestReset({ email: profile.data!.email }).unwrap();
              Alert.alert('Check your email', t('A reset code is on its way.'));
            } catch (failure) {
              Alert.alert('Could not send code', errorMessage(failure));
            }
          },
        },
      ],
    );
  }
  function confirmLogout() {
    Alert.alert('Sign out?', t('You can sign in again at any time.'), [
      { text: t('Cancel'), style: 'cancel' },
      {
        text: t('Sign out'),
        style: 'destructive',
        onPress: async () => {
          try {
            await logout().unwrap();
          } catch (failure) {
            Alert.alert('Sign-out notice', errorMessage(failure));
          }
        },
      },
    ]);
  }
  function confirmDelete() {
    Alert.alert(
      t('Delete account?'),
      t(
        'This permanently removes your account and data. This cannot be undone.',
      ),
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Delete'),
          style: 'destructive',
          onPress: () =>
            Alert.alert(
              'Not wired up yet',
              'Add a DELETE /account endpoint in src/services/userApi.ts and call it here.',
            ),
        },
      ],
    );
  }
  return (
    <ScreenWrapper tab>
      {profile.data ? (
        <View style={styles.profileHeader}>
          <Avatar
            name={profile.data.name}
            avatar={profile.data.avatar}
            size={96}
          />
          <AppText variant="title" accessibilityRole="header">
            {profile.data.name}
          </AppText>
          <AppText tone="muted">{profile.data.email}</AppText>
        </View>
      ) : profile.error ? (
        <ErrorState error={profile.error} retry={profile.refetch} />
      ) : (
        <ScreenSkeleton kind="profile" />
      )}
      <AppCard style={styles.list}>
        <SettingsRow
          icon={User}
          label={t('Personal information')}
          onPress={onEdit}
        />
        <SettingsRow
          icon={Lock}
          label={t('Change password')}
          onPress={changePassword}
        />
        {settings.data ? (
          <SettingsRow
            icon={Bell}
            label={t('Notifications')}
            trailing={
              <Switch
                accessibilityLabel={t('Notifications')}
                value={settings.data.notifications}
                disabled={asking || updateResult.isLoading}
                onValueChange={changeNotifications}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            }
          />
        ) : settings.error ? (
          <ErrorState error={settings.error} retry={settings.refetch} />
        ) : (
          <ScreenSkeleton kind="row" />
        )}
        {apiConfig.mode === 'mock' && settings.data?.notifications && (
          <AppButton
            variant="quiet"
            title={t('Send test notification')}
            onPress={() => {
              displayNotification({
                notification: {
                  title: t('Notifications'),
                  body: t('Tap to view orders'),
                },
                data: { screen: 'Activity' },
              }).catch(() => toast.error(t('Notifications unavailable')));
            }}
          />
        )}
        <SettingsRow
          icon={FileCheck}
          label={t('Terms & Conditions')}
          onPress={() => onLegal('terms')}
        />
        <SettingsRow
          icon={ShieldCheck}
          label={t('Privacy Policy')}
          onPress={() => onLegal('privacy')}
        />
        <SettingsRow
          icon={LogOut}
          label={t('Sign out')}
          onPress={confirmLogout}
          last
        />
      </AppCard>
      {!!updateResult.error && (
        <InlineFeedback message={errorMessage(updateResult.error)} />
      )}
      <AppCard>
        <AppText variant="label">{t('Language')}</AppText>
        <Options
          values={languageCodes}
          format={code => languageNames[code]}
          selected={language}
          onChange={value => {
            setLocalError(undefined);
            changeLanguage(value).catch(() =>
              setLocalError(t('Could not save language')),
            );
          }}
        />
        <AppText variant="label">{t('Appearance')}</AppText>
        <Options
          format={t}
          values={['System', 'Light', 'Dark'] as const}
          selected={
            appearance === 'system'
              ? 'System'
              : appearance === 'light'
              ? 'Light'
              : 'Dark'
          }
          onChange={value =>
            changeAppearance(
              value === 'System'
                ? 'system'
                : value === 'Light'
                ? 'light'
                : 'dark',
            )
          }
        />
        <InlineFeedback message={localError} />
      </AppCard>
      <AppButton
        title={t('Delete account')}
        variant="danger"
        onPress={confirmDelete}
      />
      <AppText variant="caption" tone="muted" style={styles.version}>
        Version {version}
      </AppText>
    </ScreenWrapper>
  );
}
const styles = StyleSheet.create({
  profileHeader: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  list: { padding: 0, paddingHorizontal: spacing.md, borderRadius: radius.lg },
  version: { textAlign: 'center' },
});
