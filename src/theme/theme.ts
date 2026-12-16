import { useColorScheme } from 'react-native';
import { useAppSelector } from '../redux/hooks';

const light = {
  background: '#FFFFFF',
  surface: '#F1F1F4',
  surfaceAlt: '#E7E7EC',
  border: '#E2E2E8',
  text: '#16161A',
  muted: '#8B8B94',
  primary: '#17171C',
  onPrimary: '#FFFFFF',
  accent: '#ECECF1',
  danger: '#C23B3B',
  success: '#1F8A5F',
  hero: '#16161A',
};
const dark: typeof light = {
  background: '#0E0E10',
  surface: '#1A1A1D',
  surfaceAlt: '#242428',
  border: '#2D2D32',
  text: '#F5F5F7',
  muted: '#9A9AA3',
  primary: '#F5F5F7',
  onPrimary: '#17171C',
  accent: '#242428',
  danger: '#FF7A7A',
  success: '#4ADE80',
  hero: '#1A1A1D',
};

export const spacing = { xs: 6, sm: 10, md: 16, lg: 22, xl: 30, page: 22 };
export const radius = { sm: 12, md: 16, lg: 24, round: 999 };
export const typography = {
  hero: { fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.25 },
  section: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  label: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 12, fontWeight: '500' },
} as const;

export function useTheme() {
  const appearance = useAppSelector(state => state.app.appearance);
  const system = useColorScheme();
  const isDark = (appearance === 'system' ? system : appearance) === 'dark';
  return { colors: isDark ? dark : light, isDark };
}
