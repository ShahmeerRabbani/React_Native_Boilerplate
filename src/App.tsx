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
  const { isDark } = useTheme();
  useEffect(() => connectMobileListeners(store.dispatch), []);
  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <AuthInitializer>
        <RootNavigator />
      </AuthInitializer>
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
