import { useLanguage } from '../../i18n';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppText } from '../../components/ui/AppText';
import { InlineFeedback } from '../../components/ui/Feedback';
import { Box } from '../../components/ui/Wireframe';
import { onboarding } from '../../data/mocks/fixtures';
import { useAppDispatch } from '../../redux/hooks';
import { setOnboarded } from '../../redux/slices/appSlice';
import { contentApi } from '../../services/contentApi';
import { saveOnboarding } from '../../storage/preferences';
import { radius, spacing, useTheme } from '../../theme/theme';

export function OnboardingPage() {
  const { t, localize, direction: layoutDirection } = useLanguage();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const { data } = contentApi.useOnboardingQuery();
  const pages = data?.length === 3 ? data : onboarding;
  const page = pages[step];
  const last = step === pages.length - 1;
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const dispatch = useAppDispatch();
  const move = (direction: number) =>
    setStep(current =>
      Math.max(0, Math.min(current + direction, pages.length - 1)),
    );
  const swipe = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-18, 18])
    .runOnJS(true)
    .onEnd(event => {
      if (Math.abs(event.translationX) >= 40)
        move(
          (
            layoutDirection === 'rtl'
              ? event.translationX > 0
              : event.translationX < 0
          )
            ? 1
            : -1,
        );
    });

  async function finish() {
    if (saving) return;
    setSaving(true);
    setError(undefined);
    try {
      await saveOnboarding();
      dispatch(setOnboarded(true));
    } catch {
      setError(t('Could not save onboarding. Please try again.'));
      setSaving(false);
    }
  }

  return (
    <ScreenWrapper scroll={false}>
      <View style={styles.page}>
        <View style={styles.top}>
          <AppText variant="label">NativeTemplate</AppText>
          <AppButton
            title={t('Skip')}
            variant="quiet"
            onPress={finish}
            disabled={saving}
          />
        </View>
        <GestureDetector gesture={swipe}>
          <Animated.View
            key={localize(page.title)}
            collapsable={false}
            entering={reducedMotion ? undefined : FadeIn.duration(240)}
            style={styles.content}
          >
            <Box height={260} round={radius.lg} />
            <AppText
              variant="hero"
              accessibilityRole="header"
              style={styles.center}
            >
              {localize(page.title)}
            </AppText>
            <AppText tone="muted" style={styles.center}>
              {localize(page.detail)}
            </AppText>
          </Animated.View>
        </GestureDetector>
        <View style={styles.bottom}>
          <View
            style={styles.indicators}
            accessible
            accessibilityLabel={t('Page {current} of {total}')
              .replace('{current}', String(step + 1))
              .replace('{total}', String(pages.length))}
          >
            {pages.map((item, index) => (
              <View
                key={item.title}
                style={[
                  styles.dot,
                  index === step && styles.activeDot,
                  {
                    backgroundColor:
                      index === step ? colors.primary : colors.border,
                  },
                ]}
              />
            ))}
          </View>
          <InlineFeedback message={error} />
          <AppButton
            title={last ? t('Get started') : t('Next')}
            onPress={last ? finish : () => move(1)}
            loading={saving}
          />
          {!!step && (
            <AppButton
              title={t('Back')}
              variant="quiet"
              onPress={() => move(-1)}
              disabled={saving}
            />
          )}
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  center: { textAlign: 'center' },
  bottom: { gap: spacing.sm },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  dot: { width: 7, height: 7, borderRadius: radius.round },
  activeDot: { width: 24 },
});
