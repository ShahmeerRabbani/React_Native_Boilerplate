import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { spacing } from '../../theme/theme';

export function ToastHost() {
  const { top } = useSafeAreaInsets();
  return <Toast topOffset={top + spacing.sm} visibilityTime={3500} />;
}
