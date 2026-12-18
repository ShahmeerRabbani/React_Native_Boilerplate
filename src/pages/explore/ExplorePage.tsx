import { useLanguage } from '../../i18n';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppButton } from '../../components/ui/AppButton';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { Options } from '../../components/ui/Controls';
import {
  Box,
  Card,
  Line,
  Row,
  SearchBar,
  SectionTitle,
} from '../../components/ui/Wireframe';
import type { ProtectedParams } from '../../navigation/types';
import { radius, spacing, useTheme } from '../../theme/theme';

const filters = ['Near me', 'Rating', 'Free ship', 'Hot'] as const;
const layouts = ['List', 'Grid'] as const;
const slots = [0, 1, 2, 3, 4];

export function ExplorePage({
  onItem,
  request,
}: {
  onItem: (id: string) => void;
  request?: { query: string };
}) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>('Near me');
  const [layout, setLayout] = useState<(typeof layouts)[number]>('List');
  const { colors } = useTheme();
  const open = () => onItem('placeholder');
  function search(text: string) {
    if (!text) return;
    setQuery(text);
    setResults(true);
    setHistory(current =>
      [text, ...current.filter(entry => entry !== text)].slice(0, 8),
    );
  }
  useEffect(() => {
    if (request) search(request.query);
  }, [request]);
  const bar = (
    <SearchBar
      value={query}
      onChangeText={text => {
        setQuery(text);
        if (!text) setResults(false);
      }}
      onSubmit={search}
      onBack={
        results
          ? () => {
              setQuery('');
              setResults(false);
            }
          : undefined
      }
    />
  );
  if (!results)
    return (
      <ScreenWrapper tab>
        {bar}
        {!!history.length && (
          <>
            <SectionTitle
              title={t('History')}
              action={t('Delete all')}
              onAction={() => setHistory([])}
            />
            <View style={styles.history}>
              {history.map(entry => (
                <Pressable
                  key={entry}
                  accessibilityRole="button"
                  onPress={() => search(entry)}
                  style={[styles.chip, { backgroundColor: colors.surface }]}
                >
                  <AppText variant="caption">{entry}</AppText>
                </Pressable>
              ))}
            </View>
          </>
        )}
        <SectionTitle title={t('Suggestions')} />
        <View style={styles.wrap}>
          <Card width="48%" onPress={open} />
          <Card width="48%" onPress={open} />
        </View>
        <SectionTitle title={t('Bought before')} />
        <Row onPress={open} />
      </ScreenWrapper>
    );
  return (
    <ScreenWrapper tab>
      {bar}
      <Options
        format={t}
        values={filters}
        selected={filter}
        onChange={setFilter}
      />
      <SectionTitle title={`${t('Results for')} “${query}”`} />
      <Options
        format={t}
        values={layouts}
        selected={layout}
        onChange={setLayout}
      />
      {layout === 'List' ? (
        slots.map(slot => <Row key={slot} onPress={open} />)
      ) : (
        <View style={styles.wrap}>
          {slots.slice(0, 4).map(slot => (
            <Card key={slot} width="48%" onPress={open} />
          ))}
        </View>
      )}
    </ScreenWrapper>
  );
}

export function ItemDetailPage({
  navigation,
}: NativeStackScreenProps<ProtectedParams, 'ItemDetail'>) {
  const { t } = useLanguage();
  return (
    <ScreenWrapper>
      <AppHeader title={t('Item details')} onBack={navigation.goBack} />
      <Box height={260} round={radius.lg} />
      <Line width="65%" height={18} />
      <Line width="35%" />
      <AppText variant="section">{t('Description')}</AppText>
      <Line />
      <Line />
      <Line width="70%" />
      <AppButton title={t('Add to order')} onPress={navigation.goBack} />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  history: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    height: 32,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    justifyContent: 'center',
  },
});
