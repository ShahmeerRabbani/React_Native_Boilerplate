import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { AppButton } from '../components/ui/AppButton';
import { AppCard } from '../components/ui/AppCard';
import { AppText } from '../components/ui/AppText';
import { RegistrationOtpPage } from '../pages/auth/OtpPage';
import { CompleteProfilePage } from '../pages/settings/ProfilePage';
import { useAppDispatch } from '../redux/hooks';
import { acknowledgeRegistration } from '../redux/slices/authSlice';
import { useTheme } from '../theme/theme';
import type { RouteConfig } from './routeConfig';
import type { VerificationParams } from './types';

const Stack = createNativeStackNavigator<VerificationParams>();
const routes: RouteConfig<VerificationParams>[] = [
  { name: 'VerifyRegistration', component: RegistrationOtpPage },
  { name: 'CompleteProfile', component: CompleteProfilePage },
  { name: 'RegistrationSuccess', component: SuccessPage },
];

function SuccessPage() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  return (
    <ScreenWrapper>
      <AppCard>
        <CircleCheck size={42} color={colors.success} />
        <AppText variant="title" accessibilityRole="header">
          You’re all set.
        </AppText>
        <AppText tone="muted">
          Your account is ready. Continue to your workspace.
        </AppText>
      </AppCard>
      <AppButton
        title="Continue to Home"
        onPress={() => dispatch(acknowledgeRegistration())}
      />
    </ScreenWrapper>
  );
}

export function VerificationNavigator({
  screen,
}: {
  screen: keyof VerificationParams;
}) {
  const route = routes.find(entry => entry.name === screen)!;
  return (
    <Stack.Navigator
      key={screen}
      screenOptions={{ headerShown: false, gestureEnabled: false }}
    >
      <Stack.Screen {...route} />
    </Stack.Navigator>
  );
}
