import { useState } from 'react';
import { welcomeConfig } from '../config/welcome';
import { WelcomePage } from '../pages/welcome/WelcomePage';
import { useLanguage } from '../i18n';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingPage } from '../pages/onboarding/OnboardingPage';
import { useAppSelector } from '../redux/hooks';
import { useTheme } from '../theme/theme';
import { navigationRef } from './navigationRef';
import { rootDestination } from './routes';
import { AuthNavigator } from './AuthNavigator';
import { ProtectedNavigator } from './ProtectedNavigator';
import { VerificationNavigator } from './VerificationNavigator';

type RootParams = {
  Welcome: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Verification: undefined;
  Protected: undefined;
};
const Stack = createNativeStackNavigator<RootParams>();

export function RootNavigator() {
  const [welcome, setWelcome] = useState(welcomeConfig.showWelcomeScreen);
  const phase = useAppSelector(state => state.auth.phase);
  const onboarded = useAppSelector(state => state.app.onboarded);
  const destination = rootDestination(phase, onboarded);
  const { direction } = useLanguage();
  const { colors, isDark } = useTheme();
  const navigationTheme = isDark ? DarkTheme : DefaultTheme;
  if (destination === 'Splash') return null;
  return (
    <NavigationContainer
      direction={direction}
      ref={navigationRef}
      theme={{
        ...navigationTheme,
        colors: {
          ...navigationTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          notification: colors.danger,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'none',
          gestureEnabled: false,
        }}
      >
        {destination === 'Onboarding' && welcome ? (
          <Stack.Screen name="Welcome">
            {() => <WelcomePage onStart={() => setWelcome(false)} />}
          </Stack.Screen>
        ) : destination === 'Onboarding' ? (
          <Stack.Screen name="Onboarding" component={OnboardingPage} />
        ) : destination === 'Auth' ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : destination === 'Protected' ? (
          <Stack.Screen name="Protected" component={ProtectedNavigator} />
        ) : (
          <Stack.Screen name="Verification">
            {() => <VerificationNavigator screen={destination} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
