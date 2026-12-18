import { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import GitBranch from 'lucide-react-native/icons/git-branch';
import Languages from 'lucide-react-native/icons/languages';
import Palette from 'lucide-react-native/icons/palette';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppText } from '../../components/ui/AppText';
import { Options } from '../../components/ui/Controls';
import { welcomeConfig } from '../../config/welcome';
import { languageNames, languageCodes, useLanguage } from '../../i18n';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { setAppearance } from '../../redux/slices/appSlice';
import { showError } from '../../services/toast';
import { saveAppearance } from '../../storage/preferences';
import { radius, spacing, useTheme } from '../../theme/theme';
import type { Appearance } from '../../types/models';

export function WelcomePage({ onStart }: { onStart: () => void }) {
  const { t, language, changeLanguage } = useLanguage();
  const { colors, isDark } = useTheme();
  const dispatch = useAppDispatch();
  const appearance = useAppSelector(state => state.app.appearance);
  const [panel, setPanel] = useState<'theme' | 'language'>();
  const accent = isDark ? '#61DAFB' : '#087EA4'; // React brand blue
  function open(url: string) {
    Linking.openURL(url).catch(() => showError(t('Could not open link')));
  }
  async function chooseTheme(value: Appearance) {
    try {
      await saveAppearance(value);
      dispatch(setAppearance(value));
      setPanel(undefined);
    } catch {
      showError(t('Could not save your appearance preference.'));
    }
  }
  const actions = [
    { key: 'github', label: 'GitHub', Icon: GitBranch },
    { key: 'theme', label: t('Appearance'), Icon: Palette },
    { key: 'language', label: t('Language'), Icon: Languages },
  ] as const;
  return (
    <ScreenWrapper fillContent>
      <View style={styles.content}>
        {welcomeConfig.artwork && (
          <Image
            source={welcomeConfig.artwork}
            style={styles.art}
            resizeMode="contain"
            accessible={false}
          />
        )}
        <View style={styles.heading}>
          <AppText variant="hero" accessibilityRole="header">
            {t('Welcome to')}
          </AppText>
          <AppText variant="title" style={{ color: accent }}>
            React Native Boilerplate
          </AppText>
        </View>
        <AppText style={styles.description}>
          {t(
            'Explore the source code, choose a theme or switch languages before you get started.',
          )}
        </AppText>
        <View style={styles.actions}>
          {actions.map(({ key, label, Icon }) => {
            const selected = panel === key;
            return (
              <Pressable
                key={key}
                accessibilityLabel={label}
                accessibilityRole={key === 'github' ? 'link' : 'button'}
                accessibilityState={
                  key === 'github' ? undefined : { expanded: selected }
                }
                onPress={() =>
                  key === 'github'
                    ? open(welcomeConfig.repository)
                    : setPanel(selected ? undefined : key)
                }
                style={({ pressed }) => [
                  styles.action,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    {
                      backgroundColor: colors.surface,
                      borderColor: selected ? accent : colors.surface,
                    },
                  ]}
                >
                  <Icon size={24} color={accent} />
                </View>
                <AppText variant="caption" style={styles.label}>
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {panel === 'theme' && (
          <Options
            values={['system', 'light', 'dark'] as const}
            selected={appearance}
            format={value =>
              t(
                ({ system: 'System', light: 'Light', dark: 'Dark' } as const)[
                  value
                ],
              )
            }
            onChange={chooseTheme}
          />
        )}
        {panel === 'language' && (
          <Options
            values={languageCodes}
            selected={language}
            format={value => languageNames[value]}
            onChange={value => {
              changeLanguage(value)
                .then(() => setPanel(undefined))
                .catch(() => showError(t('Could not save language')));
            }}
          />
        )}
        <AppButton title={t('Get started')} onPress={onStart} />
        <Pressable
          accessibilityRole="link"
          onPress={() => open(welcomeConfig.documentation)}
          style={styles.docs}
        >
          <BookOpen size={17} color={accent} />
          <AppText variant="label" style={{ color: accent }}>
            {t('Documentation')}
          </AppText>
        </Pressable>
        <AppText tone="muted" variant="caption" style={styles.label}>
          {t('Created by {name}').replace('{name}', welcomeConfig.author)}
        </AppText>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  art: { width: '100%', aspectRatio: 1.3, maxHeight: 320 },
  heading: { gap: spacing.xs },
  description: { lineHeight: 23 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  action: { flex: 1, alignItems: 'center', gap: spacing.sm },
  icon: {
    height: 56,
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  pressed: { opacity: 0.6 },
  label: { textAlign: 'center' },
  docs: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: -spacing.sm,
  },
});
