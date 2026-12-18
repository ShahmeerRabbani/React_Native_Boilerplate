import { useLanguage } from '../../i18n';
import { StyleSheet, View } from 'react-native';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppText } from '../../components/ui/AppText';
import { Card } from '../../components/ui/Wireframe';
import { spacing } from '../../theme/theme';

export function FavoritePage({ onItem }: { onItem: (id: string) => void }) {
  const { t } = useLanguage();
  return (
    <ScreenWrapper tab>
      <AppText variant="title" accessibilityRole="header">
        {t('Favorite')}
      </AppText>
      <View style={styles.grid}>
        {[0, 1, 2, 3, 4, 5].map(slot => (
          <Card key={slot} width="48%" onPress={() => onItem('placeholder')} />
        ))}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
