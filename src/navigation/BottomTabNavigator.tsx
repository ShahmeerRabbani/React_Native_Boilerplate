import { useNotifications } from '../hooks/useNotifications';
import { useLanguage, type Message } from '../i18n';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Heart from 'lucide-react-native/icons/heart';
import House from 'lucide-react-native/icons/house';
import Search from 'lucide-react-native/icons/search';
import ShoppingCart from 'lucide-react-native/icons/shopping-cart';
import User from 'lucide-react-native/icons/user';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityPage } from '../pages/activity/ActivityPage';
import { FavoritePage } from '../pages/favorite/FavoritePage';
import { ExplorePage } from '../pages/explore/ExplorePage';
import { HomePage } from '../pages/home/HomePage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { useTheme } from '../theme/theme';
import type { ProtectedParams, TabParams } from './types';

const Tabs = createBottomTabNavigator<TabParams>();
function renderIcon(Icon: LucideIcon) {
  return ({ color, size }: { color: string; size: number }) => (
    <Icon size={size} color={color} />
  );
}
const tabs: Record<keyof TabParams, { label: Message; icon: LucideIcon }> = {
  Home: { label: 'Home', icon: House },
  Explore: { label: 'Search', icon: Search },
  Activity: { label: 'Order', icon: ShoppingCart },
  Favorite: { label: 'Favorite', icon: Heart },
  Settings: { label: 'Profile', icon: User },
};
export function BottomTabNavigator({
  navigation: stack,
}: NativeStackScreenProps<ProtectedParams, 'Tabs'>) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  useNotifications(stack);
  const openItem = (id: string) => stack.navigate('ItemDetail', { id });
  return (
    <Tabs.Navigator
      initialRouteName="Home"
      backBehavior="initialRoute"
      screenOptions={({ route }) => {
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 0,
            height: 64,
            paddingTop: 8,
            paddingBottom: 10,
            ...Platform.select({
              ios: {
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: -2 },
              },
              android: { elevation: 10 },
            }),
          },
          tabBarLabel: t(tabs[route.name].label),
          tabBarIcon: renderIcon(tabs[route.name].icon),
        };
      }}
    >
      <Tabs.Screen name="Home">
        {({ navigation }) => (
          <HomePage
            onItem={openItem}
            onExplore={query =>
              navigation.navigate('Explore', query ? { query } : undefined)
            }
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="Explore">
        {({ route }) => (
          <ExplorePage onItem={openItem} request={route.params} />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="Activity" component={ActivityPage} />
      <Tabs.Screen name="Favorite">
        {() => <FavoritePage onItem={openItem} />}
      </Tabs.Screen>
      <Tabs.Screen name="Settings">
        {() => (
          <SettingsPage
            onEdit={() => stack.navigate('EditProfile')}
            onLegal={type => stack.navigate('Legal', { type })}
          />
        )}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}
