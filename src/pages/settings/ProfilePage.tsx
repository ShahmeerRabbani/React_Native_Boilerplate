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
  const { colors } = useTheme();
  const [error, setError] = useState<string>();
  const [update, updateResult] = userApi.useUpdateProfileMutation();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      phone: profile.phone ?? '',
      avatar: profile.avatar ?? '',
    },
  });
  const submit = handleSubmit(async fields => {
    setError(undefined);
    try {
      await update(fields).unwrap();
      onSaved();
    } catch (failure) {
      setError(errorMessage(failure));
    }
  });
  return (
    <>
      <AppText variant="label">Demo avatar</AppText>
      <Controller
        name="avatar"
        control={control}
        render={({ field }) => (
          <View style={styles.avatars}>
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
      <FormField
        name="name"
        control={control}
        label="Name"
        autoComplete="name"
      />
      <FormField
        name="phone"
        control={control}
        label="Phone (optional)"
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <InlineFeedback message={error} />
      <AppButton
        title="Save profile"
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
  const query = userApi.useProfileQuery();
  return (
    <ScreenWrapper keyboard>
      <AppHeader
        title={title}
        subtitle="Choose a name and avatar for your workspace."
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
  const dispatch = useAppDispatch();
  const [logout] = authApi.useLogoutMutation();
  const leave = () =>
    Alert.alert(
      'Return to sign in?',
      'Your profile can be completed after signing in again.',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ],
    );
  return (
    <ProfileScreen
      title="Complete your profile"
      onBack={leave}
      onSaved={() => dispatch(finishProfile())}
    />
  );
}

export function EditProfilePage({
  navigation,
}: NativeStackScreenProps<ProtectedParams, 'EditProfile'>) {
  return (
    <ProfileScreen
      title="Edit profile"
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
