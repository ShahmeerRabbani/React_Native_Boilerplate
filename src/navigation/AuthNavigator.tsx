import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  SignupPage,
} from '../pages/auth/GuestPages';
import { ResetOtpPage } from '../pages/auth/OtpPage';
import { LegalPage } from '../pages/legal/LegalPage';
import type { RouteConfig } from './routeConfig';
import type { GuestParams } from './types';

const Stack = createNativeStackNavigator<GuestParams>();

const routes: RouteConfig<GuestParams>[] = [
  { name: 'Login', component: LoginPage },
  { name: 'Signup', component: SignupPage },
  { name: 'ForgotPassword', component: ForgotPasswordPage },
  { name: 'ResetOtp', component: ResetOtpPage },
  { name: 'ResetPassword', component: ResetPasswordPage },
  { name: 'Legal', component: LegalPage },
];

export function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      {routes.map(route => (
        <Stack.Screen key={route.name} {...route} />
      ))}
    </Stack.Navigator>
  );
}
