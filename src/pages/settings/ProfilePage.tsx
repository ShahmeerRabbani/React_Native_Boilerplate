import { apiConfig } from '../../config/api';
import { pickImage } from '../../services/imagePicker';

import { toast } from '../../services/toast';
import { useLanguage } from '../../i18n';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { errorMessage } from '../../api/baseQuery';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppHeader } from '../../components/ui/AppHeader';
import { Avatar } from '../../components/ui/AppImage';
import { AppText } from '../../components/ui/AppText';
import { ErrorState, InlineFeedback } from '../../components/ui/Feedback';
import { FormField } from '../../components/ui/FormField';
import { ScreenSkeleton } from '../../components/ui/Skeleton';
import type { ProtectedParams } from '../../navigation/types';
import { useAppDispatch } from '../../redux/hooks';
import { finishProfile } from '../../redux/slices/authSlice';
import { authApi } from '../../services/authApi';
import { userApi } from '../../services/userApi';
import { radius, spacing, useTheme } from '../../theme/theme';
import type { Profile } from '../../types/models';
import { profileSchema } from '../auth/validation';

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: () => void;
}) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const [error, setError] = useState<string>();
  const [update, updateResult] = userApi.useUpdateProfileMutation();
  const [picking, setPicking] = useState(false);
  const { control, handleSubmit, formState, setValue } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      phone: profile.phone ?? '',
      avatar: profile.avatar ?? '',
    },
  });
  async function choose(source: 'camera' | 'gallery') {
    setPicking(true);
    try {
      const result = await pickImage(source, language);
      if (result.kind === 'selected')
        setValue('avatar', result.uri, {
          shouldDirty: true,
          shouldValidate: true,
        });
      if (result.kind === 'permission' && result.status !== 'blocked') {
        toast.error(
          t(
            result.status === 'unavailable'
              ? 'Camera unavailable'
              : 'Camera access required',
          ),
        );
      }
    } catch {
      toast.error(t('Could not load photo'));
    } finally {
      setPicking(false);
    }
  }
  const submit = handleSubmit(async fields => {
    setError(undefined);
    try {
      await update(fields).unwrap();
      toast.success(t('Profile saved'));
      onSaved();
    } catch (failure) {
      setError(errorMessage(failure));
    }
  });
  return (
    <>
      <AppText variant="label">{t('Demo avatar')}</AppText>
      <Controller
        name="avatar"
        control={control}
        render={({ field }) => (
          <View style={styles.avatars}>
            {field.value.length > 1 && (
              <Avatar name={profile.name} avatar={field.value} size={64} />
            )}
            {['', '0', '1', '2'].map((value, index) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={
                  index ? 'Avatar ' + index : 'Initial avatar'
                }
                accessibilityState={{ selected: field.value === value }}
                style={[
                  styles.choice,
                  field.value === value && { borderColor: colors.primary },
                ]}
                onPress={() => field.onChange(value)}
              >
                <Avatar name={profile.name} avatar={value} size={42} />
              </Pressable>
            ))}
          </View>
        )}
      />
      {apiConfig.mode === 'mock' && (
        <View style={styles.avatars}>
          <AppButton
            variant="outline"
            title={t('Choose photo')}
            disabled={picking || formState.isSubmitting}
            onPress={() => choose('gallery')}
          />
          <AppButton
            variant="outline"
            title={t('Take photo')}
            disabled={picking || formState.isSubmitting}
            onPress={() => choose('camera')}
          />
        </View>
      )}
      <FormField
        name="name"
        control={control}
        label={t('Name')}
        autoComplete="name"
      />
      <FormField
        name="phone"
        control={control}
        label={t('Phone (optional)')}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <InlineFeedback message={error} />
      <AppButton
        title={t('Save profile')}
        disabled={picking}
        onPress={submit}
        loading={formState.isSubmitting || updateResult.isLoading}
      />
    </>
  );
}

function ProfileScreen({
  title,
  onBack,
  onSaved,
}: {
  title: string;
  onBack: () => void;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const query = userApi.useProfileQuery();
  return (
    <ScreenWrapper keyboard>
      <AppHeader
        title={title}
        subtitle={t('Choose a name and avatar for your workspace.')}
        onBack={onBack}
      />
      {query.data ? (
        <ProfileForm profile={query.data} onSaved={onSaved} />
      ) : query.error ? (
        <ErrorState error={query.error} retry={query.refetch} />
      ) : (
        <ScreenSkeleton kind="form" />
      )}
    </ScreenWrapper>
  );
}

export function CompleteProfilePage() {
  const { t } = useLanguage();
  const dispatch = useAppDispatch();
  const [logout] = authApi.useLogoutMutation();
  const leave = () =>
    Alert.alert(
      t('Return to sign in?'),
      t('Your profile can be completed after signing in again.'),
      [
        { text: t('Stay'), style: 'cancel' },
        {
          text: t('Sign out'),
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ],
    );
  return (
    <ProfileScreen
      title={t('Complete your profile')}
      onBack={leave}
      onSaved={() => dispatch(finishProfile())}
    />
  );
}

export function EditProfilePage({
  navigation,
}: NativeStackScreenProps<ProtectedParams, 'EditProfile'>) {
  const { t } = useLanguage();
  return (
    <ProfileScreen
      title={t('Edit profile')}
      onBack={navigation.goBack}
      onSaved={navigation.goBack}
    />
  );
}

const styles = StyleSheet.create({
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choice: {
    padding: 4,
    borderWidth: 2,
    borderRadius: radius.round,
    borderColor: 'transparent',
  },
});
