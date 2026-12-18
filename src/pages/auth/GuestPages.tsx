import { useLanguage } from '../../i18n';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import Layers3 from 'lucide-react-native/icons/layers-3';
import Lock from 'lucide-react-native/icons/lock';
import Mail from 'lucide-react-native/icons/mail';
import User from 'lucide-react-native/icons/user';
import {
  pageStyles,
  ScreenWrapper,
} from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppCard } from '../../components/ui/AppCard';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { Checkbox, Options } from '../../components/ui/Controls';
import { InlineFeedback } from '../../components/ui/Feedback';
import { FormField } from '../../components/ui/FormField';
import { SocialRow } from '../../components/ui/SocialRow';
import { apiConfig } from '../../config/api';
import { demoEmail, demoPassword } from '../../data/mocks/mockDatabase';
import type { GuestParams } from '../../navigation/types';
import { useAppSelector } from '../../redux/hooks';
import { authApi } from '../../services/authApi';
import { showError, showSuccess } from '../../services/toast';
import { radius, spacing, useTheme } from '../../theme/theme';
import { errorMessage } from '../../api/baseQuery';
import {
  forgotSchema,
  loginSchema,
  resetSchema,
  signupSchema,
} from './validation';

function AuthBrand({ title, subtitle }: { title: string; subtitle: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.brand}>
      <View style={[styles.mark, { backgroundColor: colors.surfaceAlt }]}>
        <Layers3 size={26} color={colors.primary} />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.center}>
        {title}
      </AppText>
      <AppText tone="muted" style={styles.center}>
        {subtitle}
      </AppText>
    </View>
  );
}

const methods = ['Email', 'Phone'] as const;
function AuthMethodToggle() {
  const { t } = useLanguage();
  const [method, setMethod] = useState<(typeof methods)[number]>('Email');
  return (
    <View style={styles.methodRow}>
      <Options
        format={t}
        values={methods}
        selected={method}
        onChange={value => {
          if (value === 'Phone') {
            Alert.alert(
              t('Phone sign-in'),
              'Not wired up in this boilerplate yet. Connect a provider in src/services/authApi.ts.',
            );
            return;
          }
          setMethod(value);
        }}
      />
    </View>
  );
}

function Divider({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.divider}>
      <View style={[styles.hr, { backgroundColor: colors.border }]} />
      <AppText tone="muted" variant="caption">
        {label}
      </AppText>
      <View style={[styles.hr, { backgroundColor: colors.border }]} />
    </View>
  );
}

export function LoginPage({
  navigation,
}: NativeStackScreenProps<GuestParams, 'Login'>) {
  const { t, localize } = useLanguage();
  const [login, result] = authApi.useLoginMutation();
  const [remember, setRemember] = useState(true);
  const { control, handleSubmit, setValue, formState } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const notice = useAppSelector(state => state.auth.notice);
  const submit = handleSubmit(async fields => {
    try {
      await login(fields).unwrap();
      showSuccess(t('Signed in successfully.'), t('Welcome'));
    } catch (error) {
      showError(localize(errorMessage(error)), t('Sign in failed'));
    }
  });
  return (
    <ScreenWrapper keyboard>
      <AuthBrand
        title={t('Welcome back')}
        subtitle={t('Sign in to continue to your workspace.')}
      />
      <AuthMethodToggle />
      <InlineFeedback
        message={result.error ? errorMessage(result.error) : notice}
      />
      <FormField
        name="email"
        control={control}
        label={t('Email')}
        icon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <FormField
        name="password"
        control={control}
        label={t('Password')}
        icon={Lock}
        password
        autoComplete="current-password"
      />
      <View style={styles.inlineRow}>
        <Checkbox
          label={t('Remember me')}
          value={remember}
          onChange={setRemember}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <AppText variant="label" tone="primary">
            {t('Forgot password?')}
          </AppText>
        </Pressable>
      </View>
      <AppButton
        title={t('Sign in')}
        onPress={submit}
        loading={formState.isSubmitting || result.isLoading}
      />
      <View style={styles.inlineCenter}>
        <AppText tone="muted">{t('Are you new?')} </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Signup')}
        >
          <AppText variant="label" tone="primary">
            {t('Register')}
          </AppText>
        </Pressable>
      </View>
      {apiConfig.mode === 'mock' && (
        <AppCard>
          <AppText variant="label">{t('Demo account')}</AppText>
          <AppText tone="muted">{demoEmail}</AppText>
          <AppButton
            title={t('Fill demo credentials')}
            variant="quiet"
            onPress={() => {
              setValue('email', demoEmail);
              setValue('password', demoPassword);
            }}
          />
        </AppCard>
      )}
      <Divider label={t('or continue with')} />
      <SocialRow />
    </ScreenWrapper>
  );
}

export function SignupPage({
  navigation,
}: NativeStackScreenProps<GuestParams, 'Signup'>) {
  const { t } = useLanguage();
  const [register, result] = authApi.useRegisterMutation();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmation: '',
      consent: false,
    },
  });
  const submit = handleSubmit(async ({ name, email, password, consent }) => {
    try {
      await register({ name, email, password, consent }).unwrap();
    } catch {}
  });
  return (
    <ScreenWrapper keyboard>
      <AppHeader title={t('Create an account')} onBack={navigation.goBack} />
      <AuthMethodToggle />
      {result.error && <InlineFeedback message={errorMessage(result.error)} />}
      <FormField
        name="email"
        control={control}
        label={t('Email')}
        icon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <FormField
        name="name"
        control={control}
        label={t('Name')}
        icon={User}
        autoComplete="name"
      />
      <FormField
        name="password"
        control={control}
        label={t('Password')}
        icon={Lock}
        password
        hint="Use at least 8 characters."
        autoComplete="new-password"
      />
      <FormField
        name="confirmation"
        control={control}
        label={t('Confirm password')}
        icon={Lock}
        password
        autoComplete="new-password"
      />
      <Controller
        name="consent"
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Checkbox
              label={t('I accept the Terms & Conditions and Privacy Policy')}
              value={field.value}
              onChange={field.onChange}
            />
            <InlineFeedback message={fieldState.error?.message} />
          </>
        )}
      />
      <View style={pageStyles.row}>
        <AppButton
          title={t('Terms & Conditions')}
          variant="quiet"
          onPress={() => navigation.navigate('Legal', { type: 'terms' })}
        />
        <AppButton
          title={t('Privacy Policy')}
          variant="quiet"
          onPress={() => navigation.navigate('Legal', { type: 'privacy' })}
        />
      </View>
      <AppButton
        title={t('Create account')}
        onPress={submit}
        loading={formState.isSubmitting || result.isLoading}
      />
      <View style={styles.inlineCenter}>
        <AppText tone="muted">{t('Already have an account?')} </AppText>
        <Pressable accessibilityRole="button" onPress={navigation.goBack}>
          <AppText variant="label" tone="primary">
            {t('Sign in')}
          </AppText>
        </Pressable>
      </View>
    </ScreenWrapper>
  );
}

export function ForgotPasswordPage({
  navigation,
}: NativeStackScreenProps<GuestParams, 'ForgotPassword'>) {
  const { t } = useLanguage();
  const [request, result] = authApi.useForgotPasswordMutation();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(async fields => {
    try {
      const challenge = await request(fields).unwrap();
      navigation.navigate('ResetOtp', { challenge });
    } catch {}
  });
  return (
    <ScreenWrapper keyboard>
      <AppHeader
        title={t('Forgot password?')}
        subtitle={t('Enter the email address you use to sign in.')}
        onBack={navigation.goBack}
      />
      <FormField
        name="email"
        control={control}
        label={t('Email')}
        icon={Mail}
        autoComplete="email"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {result.error && <InlineFeedback message={errorMessage(result.error)} />}
      <AppButton
        title={t('Request reset code')}
        onPress={submit}
        loading={formState.isSubmitting || result.isLoading}
      />
    </ScreenWrapper>
  );
}

export function ResetPasswordPage({
  navigation,
  route,
}: NativeStackScreenProps<GuestParams, 'ResetPassword'>) {
  const { t } = useLanguage();
  const [reset, result] = authApi.useResetPasswordMutation();
  const [validation, setValidation] = useState<string>();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmation: '' },
  });
  const submit = handleSubmit(async ({ password }) => {
    if (!route.params?.proof) {
      setValidation(t('Request a reset code before changing your password.'));
      return;
    }
    try {
      await reset({ proof: route.params.proof, password }).unwrap();
      navigation.popToTop();
      Alert.alert(t('Password updated'), t('Sign in using your new password.'));
    } catch {}
  });
  return (
    <ScreenWrapper keyboard>
      <AppHeader
        title={t('Set a new password')}
        subtitle={t('Use at least eight characters.')}
        onBack={navigation.goBack}
      />
      <FormField
        name="password"
        control={control}
        label={t('New password')}
        icon={Lock}
        password
        autoComplete="new-password"
      />
      <FormField
        name="confirmation"
        control={control}
        label={t('Confirm password')}
        icon={Lock}
        password
        autoComplete="new-password"
      />
      <InlineFeedback
        message={result.error ? errorMessage(result.error) : validation}
      />
      <AppButton
        title={t('Save password')}
        onPress={submit}
        loading={formState.isSubmitting || result.isLoading}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  mark: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    marginBottom: spacing.xs,
  },
  center: { textAlign: 'center' },
  methodRow: { alignItems: 'center' },
  inlineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: spacing.xs,
  },
  inlineCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  hr: { flex: 1, height: 1 },
});
