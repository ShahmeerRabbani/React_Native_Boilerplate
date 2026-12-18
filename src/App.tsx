import { useAppSelector } from './redux/hooks';
import { clearNotificationsOnLogout } from './services/NotificationService';
import { ToastHost } from './components/ui/ToastHost';
import { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AuthInitializer } from './navigation/AuthInitializer';
import { RootNavigator } from './navigation/RootNavigator';
import { connectMobileListeners, store } from './redux/store';
import { useTheme } from './theme/theme';

function AppContent() {
  const phase = useAppSelector(state => state.auth.phase);
  useEffect(() => {
    if (phase === 'unauthenticated')
      clearNotificationsOnLogout().catch(() => {
        if (__DEV__) console.warn('Notification cleanup failed');
      });
  }, [phase]);
  const { isDark } = useTheme();
  useEffect(() => connectMobileListeners(store.dispatch), []);
  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <AuthInitializer>
        <RootNavigator />
      </AuthInitializer>
      <ToastHost />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <Provider store={store}>
          <AppContent />
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
