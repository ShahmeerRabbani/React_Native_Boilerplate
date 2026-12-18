import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useLanguage } from '../../i18n';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type DimensionValue,
} from 'react-native';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ImageIcon from 'lucide-react-native/icons/image';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import X from 'lucide-react-native/icons/x';
import { radius, spacing, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

export function Box({
  height,
  width = '100%',
  round = radius.sm,
}: {
  height: number;
  width?: DimensionValue;
  round?: number;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.center,
        {
          height,
          width,
          borderRadius: round,
          backgroundColor: colors.surfaceAlt,
        },
      ]}
    >
      {height >= 48 && <ImageIcon size={20} color={colors.muted} />}
    </View>
  );
}

export function Line({
  width = '100%',
  height = 10,
}: {
  width?: DimensionValue;
  height?: number;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius.round,
        backgroundColor: colors.surfaceAlt,
      }}
    />
  );
}

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onBack,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (text: string) => void;
  onBack?: () => void;
  placeholder?: string;
}) {
  const { t, direction } = useLanguage();
  const DirectionIcon = direction === 'rtl' ? ChevronRight : ChevronLeft;
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Go back')}
          onPress={onBack}
          style={[styles.square, { backgroundColor: colors.surface }]}
        >
          <DirectionIcon size={20} color={colors.text} />
        </Pressable>
      )}
      <View style={[styles.search, { backgroundColor: colors.surface }]}>
        <Search size={18} color={colors.muted} />
        <TextInput
          accessibilityLabel={t('Search')}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => onSubmit(value.trim())}
          placeholder={placeholder ?? t('Search') + '...'}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          autoCapitalize="none"
          style={[styles.input, { color: colors.text }]}
        />
        {!!value && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Clear search')}
            hitSlop={10}
            onPress={() => onChangeText('')}
          >
            <X size={18} color={colors.muted} />
          </Pressable>
        )}
        <SlidersHorizontal size={18} color={colors.text} />
      </View>
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.between}>
      <AppText variant="section" accessibilityRole="header">
        {title}
      </AppText>
      {!!action && (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onAction}>
          <AppText variant="caption" tone="muted">
            {action}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

function AddButton() {
  const { colors } = useTheme();
  return (
    <View style={[styles.add, { backgroundColor: colors.primary }]}>
      <Plus size={16} color={colors.onPrimary} />
    </View>
  );
}

export function Card({
  onPress,
  width,
}: {
  onPress: () => void;
  width?: DimensionValue;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('Open item')}
      onPress={onPress}
      style={[styles.card, { width, backgroundColor: colors.surface }]}
    >
      <Box height={110} />
      <Line width="70%" />
      <Line width="45%" height={8} />
      <View style={styles.between}>
        <Line width={56} height={12} />
        <AddButton />
      </View>
    </Pressable>
  );
}

export function Row({ onPress }: { onPress: () => void }) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('Open item')}
      onPress={onPress}
      style={[styles.item, { backgroundColor: colors.surface }]}
    >
      <Box height={72} width={72} />
      <View style={[styles.fill, styles.lines]}>
        <Line width="75%" />
        <Line width="50%" height={8} />
        <Line width="30%" height={12} />
      </View>
      <AddButton />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  square: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flex: 1,
    height: 44,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, height: 44, paddingVertical: 0, fontSize: 15 },
  add: {
    width: 28,
    height: 28,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { padding: spacing.sm, gap: spacing.xs, borderRadius: radius.md },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radius.md,
  },
  lines: { gap: spacing.xs },
});
