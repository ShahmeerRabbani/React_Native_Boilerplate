import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import ImageOff from 'lucide-react-native/icons/image-off';
import { radius, useTheme } from '../../theme/theme';
import { AppText } from './AppText';

const discover = require('../../assets/images/discover.jpg');
const terraces = require('../../assets/images/terraces.jpg');
const orbit = require('../../assets/images/orbit.jpg');
const artwork = [discover, terraces, orbit];
export const sampleArtwork = (index?: number): number =>
  artwork[index ?? 0] ?? artwork[0];

export function AppImage({
  source,
  label,
  style,
  fit = 'cover',
}: {
  source: number | { uri: string };
  label?: string;
  style?: StyleProp<ViewStyle>;
  fit?: 'cover' | 'contain';
}) {
  const { colors } = useTheme();
  const identity = typeof source === 'number' ? String(source) : source.uri;
  const [failed, setFailed] = useState<string>();
  return (
    <View
      style={[styles.frame, { backgroundColor: colors.surfaceAlt }, style]}
      accessible={!!label}
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      {failed === identity ? (
        <ImageOff size={24} color={colors.muted} />
      ) : (
        <FastImage
          key={identity}
          accessible={false}
          source={
            typeof source === 'number' ? source : { ...source, cache: 'web' }
          }
          objectFit={fit}
          style={StyleSheet.absoluteFill}
          onError={() => setFailed(identity)}
        />
      )}
    </View>
  );
}

export function Avatar({
  name,
  avatar,
  size = 52,
}: {
  name: string;
  avatar?: string;
  size?: number;
}) {
  const { colors } = useTheme();
  const style = { width: size, height: size, borderRadius: size / 2 };
  if (avatar && /^(file|content):\/\//.test(avatar))
    return (
      <Image accessibilityLabel={name} source={{ uri: avatar }} style={style} />
    );
  if (avatar && /^[0-2]$/.test(avatar))
    return (
      <AppImage
        label={name + '’s avatar'}
        source={sampleArtwork(Number(avatar))}
        style={style}
      />
    );
  return (
    <View
      accessibilityLabel={name + '’s avatar'}
      style={[styles.frame, style, { backgroundColor: colors.surfaceAlt }]}
    >
      <AppText variant="label" tone="primary">
        {name.trim().slice(0, 1).toUpperCase()}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
  },
});
