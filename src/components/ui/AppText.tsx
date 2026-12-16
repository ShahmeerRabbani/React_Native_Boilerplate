import { Text, type TextProps } from 'react-native';
import { typography, useTheme } from '../../theme/theme';

export function AppText({
  variant = 'body',
  tone = 'text',
  style,
  ...props
}: TextProps & {
  variant?: keyof typeof typography;
  tone?: 'text' | 'muted' | 'primary' | 'onPrimary' | 'danger' | 'success';
}) {
  const { colors } = useTheme();
  return (
    <Text
      {...props}
      style={[typography[variant], { color: colors[tone] }, style]}
    />
  );
}
