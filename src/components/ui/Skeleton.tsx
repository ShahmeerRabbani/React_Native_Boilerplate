import { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { radius, spacing, useTheme } from '../../theme/theme';

export function SkeletonBlock({
  height,
  width = '100%',
  round = radius.sm,
}: {
  height: number;
  width?: DimensionValue;
  round?: number;
}) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(-1);
  const measured = useSharedValue(0);
  useEffect(() => {
    if (!reduceMotion)
      position.value = withRepeat(
        withTiming(1, { duration: 1150, easing: Easing.linear }),
        -1,
        false,
        undefined,
        ReduceMotion.System,
      );
    return () => cancelAnimation(position);
  }, [position, reduceMotion]);
  const shimmer = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * measured.value }],
  }));
  return (
    <View
      accessible={false}
      onLayout={event => {
        measured.value = event.nativeEvent.layout.width;
      }}
      style={[
        styles.block,
        {
          height,
          width,
          borderRadius: round,
          backgroundColor: colors.surfaceAlt,
        },
      ]}
    >
      {!reduceMotion && (
        <Animated.View
          style={[
            styles.highlight,
            { backgroundColor: colors.surface },
            shimmer,
          ]}
        />
      )}
    </View>
  );
}

function HomeShape() {
  return (
    <>
      <SkeletonBlock height={28} width="55%" />
      <SkeletonBlock height={44} />
      <SkeletonBlock height={140} round={radius.md} />
      <SkeletonBlock height={18} width="35%" />
      <View style={styles.grid}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map(slot => (
          <View key={slot} style={styles.category}>
            <SkeletonBlock height={60} width={60} round={radius.md} />
            <SkeletonBlock height={8} width={44} />
          </View>
        ))}
      </View>
      <SkeletonBlock height={18} width="30%" />
      <View style={styles.row}>
        <SkeletonBlock height={180} width="48%" round={radius.md} />
        <SkeletonBlock height={180} width="48%" round={radius.md} />
      </View>
    </>
  );
}

// Matches the avatar, name and email at the top of Settings.
function ProfileShape() {
  return (
    <View style={styles.center}>
      <SkeletonBlock height={96} width={96} round={radius.round} />
      <SkeletonBlock height={22} width="45%" />
      <SkeletonBlock height={14} width="60%" />
    </View>
  );
}

// Matches the edit profile form: avatar choices, two inputs and the button.
function FormShape() {
  return (
    <>
      <SkeletonBlock height={14} width="30%" />
      <View style={styles.avatars}>
        {[0, 1, 2, 3].map(slot => (
          <SkeletonBlock
            key={slot}
            height={50}
            width={50}
            round={radius.round}
          />
        ))}
      </View>
      {[0, 1, 2].map(slot => (
        <SkeletonBlock key={slot} height={48} round={radius.round} />
      ))}
    </>
  );
}

// Matches one SettingsRow: icon, label and switch.
function RowShape() {
  return (
    <View style={styles.settingsRow}>
      <SkeletonBlock height={20} width={20} />
      <SkeletonBlock height={14} width="45%" />
      <View style={styles.fill} />
      <SkeletonBlock height={26} width={46} round={radius.round} />
    </View>
  );
}

const shapes = {
  home: HomeShape,
  profile: ProfileShape,
  form: FormShape,
  row: RowShape,
};

export function ScreenSkeleton({ kind }: { kind: keyof typeof shapes }) {
  const Shape = shapes[kind];
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading content"
      accessibilityState={{ busy: true }}
      style={styles.group}
    >
      <Shape />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  fill: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  category: { width: '25%', alignItems: 'center', gap: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  center: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  avatars: { flexDirection: 'row', gap: spacing.sm },
  settingsRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  block: { overflow: 'hidden' },
  highlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '20%',
    width: '52%',
    opacity: 0.42,
  },
});
