// The app's single NavigationContainer ref, split into its own module (no
// other imports) so non-component code — API interceptors, push-notification
// handlers — can navigate without importing RootNavigator.tsx itself.
import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();
