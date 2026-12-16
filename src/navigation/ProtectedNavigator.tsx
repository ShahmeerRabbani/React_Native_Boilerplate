import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ItemDetailPage } from '../pages/explore/ExplorePage';
import { LegalPage } from '../pages/legal/LegalPage';
import { EditProfilePage } from '../pages/settings/ProfilePage';
import { BottomTabNavigator } from './BottomTabNavigator';
import type { RouteConfig } from './routeConfig';
import type { ProtectedParams } from './types';

const Stack = createNativeStackNavigator<ProtectedParams>();

const routes: RouteConfig<ProtectedParams>[] = [
  { name: 'Tabs', component: BottomTabNavigator },
  { name: 'ItemDetail', component: ItemDetailPage },
  { name: 'EditProfile', component: EditProfilePage },
  { name: 'Legal', component: LegalPage },
];

export function ProtectedNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Tabs"
      screenOptions={{ headerShown: false }}
    >
      {routes.map(route => (
        <Stack.Screen key={route.name} {...route} />
      ))}
    </Stack.Navigator>
  );
}
