import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppText } from '../../components/ui/AppText';
import {
  Box,
  Card,
  Line,
  SearchBar,
  SectionTitle,
} from '../../components/ui/Wireframe';
import { radius, spacing } from '../../theme/theme';

const slots = [0, 1, 2, 3, 4, 5, 6, 7];

export function HomePage({
  onItem,
  onExplore,
}: {
  onItem: (id: string) => void;
  onExplore: (query?: string) => void;
}) {
  const [query, setQuery] = useState('');
  const open = () => onItem('placeholder');
  return (
    <ScreenWrapper tab>
      <AppText variant="title" accessibilityRole="header">
        Good morning
      </AppText>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        onSubmit={text => {
          if (!text) return;
          setQuery('');
          onExplore(text);
        }}
      />
      <Box height={140} round={radius.md} />
      <SectionTitle title="Categories" />
      <View style={styles.grid}>
        {slots.map(slot => (
          <View key={slot} style={styles.category}>
            <Box height={60} width={60} round={radius.md} />
            <Line width={44} height={8} />
          </View>
        ))}
      </View>
      <SectionTitle
        title="Trending"
        action="View all"
        onAction={() => onExplore()}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {slots.slice(0, 4).map(slot => (
          <Card key={slot} width={160} onPress={open} />
        ))}
      </ScrollView>
      <SectionTitle
        title="Collections"
        action="View all"
        onAction={() => onExplore()}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {slots.slice(0, 4).map(slot => (
          <Box key={slot} height={160} width={120} round={radius.md} />
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  category: { width: '25%', alignItems: 'center', gap: spacing.xs },
  carousel: { gap: spacing.sm },
});
