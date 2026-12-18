import { useLanguage } from '../../i18n';
import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';
import { errorMessage } from '../../api/baseQuery';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { InlineFeedback } from '../../components/ui/Feedback';
import { OTPInput } from '../../components/ui/OTPInput';
import { apiConfig } from '../../config/api';
import { demoOtp } from '../../data/mocks/mockDatabase';
import type { GuestParams } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setChallenge } from '../../redux/slices/authSlice';
import { authApi } from '../../services/authApi';
import type { Challenge } from '../../types/models';

function OtpForm({
  challenge,
  purpose,
  onVerified,
  onResend,
  onBack,
}: {
  challenge: Challenge;
  purpose: 'register' | 'reset';
  onVerified: (code: string) => Promise<unknown>;
  onResend: (challenge: Challenge) => void;
  onBack: () => void;
}) {
  const { t } = useLanguage();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [resend, resendResult] = authApi.useResendOtpMutation();
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = Math.max(0, Math.ceil((challenge.resendAt - now) / 1000));
  const expired = now >= challenge.expiresAt;
  async function submit() {
    if (submitting || resendResult.isLoading || expired || code.length !== 6)
      return;
    setSubmitting(true);
    setError(undefined);
    try {
      await onVerified(code);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSubmitting(false);
    }
  }
  async function resendCode() {
    if (remaining || submitting || resendResult.isLoading) return;
    setError(undefined);
    try {
      onResend(await resend({ challengeId: challenge.id, purpose }).unwrap());
      setCode('');
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }
  return (
    <ScreenWrapper keyboard>
      <AppHeader
        title={
          purpose === 'register'
            ? t('Verify your email')
            : t('Check your email')
        }
        subtitle={
          purpose === 'register'
            ? t('Enter your registration code.')
            : t('If an account exists, a reset code was sent.')
        }
        onBack={onBack}
      />
      {apiConfig.mode === 'mock' && (
        <AppText tone="muted">
          {t('Demo code')}: {demoOtp}
        </AppText>
      )}
      <OTPInput value={code} onChange={setCode} onSubmit={submit} />
      <InlineFeedback
        message={
          error ||
          (expired ? t('This code expired. Request a new code.') : undefined)
        }
      />
      <AppButton
        title={t('Verify code')}
        onPress={submit}
        loading={submitting}
        disabled={expired || code.length !== 6 || resendResult.isLoading}
      />
      <AppButton
        title={
          remaining
            ? t('Resend available in {seconds}s').replace(
                '{seconds}',
                String(remaining),
              )
            : t('Resend code')
        }
        onPress={resendCode}
        variant="quiet"
        loading={resendResult.isLoading}
        disabled={remaining > 0 || submitting}
      />
    </ScreenWrapper>
  );
}

export function ResetOtpPage({
  route,
  navigation,
}: NativeStackScreenProps<GuestParams, 'ResetOtp'>) {
  const [challenge, setResetChallenge] = useState(route.params.challenge);
  const [verify] = authApi.useVerifyResetMutation();
  return (
    <OtpForm
      challenge={challenge}
      purpose="reset"
      onResend={setResetChallenge}
      onBack={navigation.goBack}
      onVerified={async code => {
        const { proof } = await verify({
          challengeId: challenge.id,
          code,
        }).unwrap();
        navigation.replace('ResetPassword', { proof });
      }}
    />
  );
}

export function RegistrationOtpPage() {
  const { t } = useLanguage();
  const challenge = useAppSelector(state => state.auth.challenge);
  const dispatch = useAppDispatch();
  const [verify] = authApi.useVerifyRegistrationMutation();
  const [logout] = authApi.useLogoutMutation();
  function leave() {
    Alert.alert(
      t('Return to sign in?'),
      t('Sign in again to resume email verification.'),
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
  }
  if (!challenge)
    return (
      <ScreenWrapper>
        <AppHeader title={t('Verification unavailable')} />
        <AppButton title={t('Return to sign in')} onPress={leave} />
      </ScreenWrapper>
    );
  return (
    <OtpForm
      challenge={challenge}
      purpose="register"
      onResend={value => dispatch(setChallenge(value))}
      onBack={leave}
      onVerified={code => verify({ challengeId: challenge.id, code }).unwrap()}
    />
  );
}
