import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { spacing, useTheme } from '../../theme/theme';
import { OfflineBanner } from '../ui/Feedback';

export const pageStyles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  stack: { gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  fill: { flex: 1 },
});

export function ScreenWrapper({
  children,
  scroll = true,
  keyboard = false,
  tab = false,
  refreshControl,
}: {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  tab?: boolean;
  refreshControl?: ScrollViewProps['refreshControl'];
}) {
  const { colors } = useTheme();
  const edges: Edge[] = tab
    ? ['top', 'left', 'right']
    : ['top', 'left', 'right', 'bottom'];
  const content = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={pageStyles.content}
      refreshControl={refreshControl}
    >
      <OfflineBanner />
      {children}
    </ScrollView>
  ) : (
    <View style={pageStyles.fill}>{children}</View>
  );
  return (
    <SafeAreaView
      edges={edges}
      style={[pageStyles.fill, { backgroundColor: colors.background }]}
    >
      {keyboard ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={pageStyles.fill}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
