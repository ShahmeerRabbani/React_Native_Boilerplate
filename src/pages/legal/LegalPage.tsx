import { useLanguage } from '../../i18n';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { legal } from '../../data/legal/content';
import { contentApi } from '../../services/contentApi';
import type { LegalType } from '../../types/models';

export function LegalPage({
  route,
  navigation,
}: {
  route: { params: { type: LegalType } };
  navigation: { goBack: () => void };
}) {
  const { t } = useLanguage();
  const type = route.params.type;
  const { data } = contentApi.useLegalQuery(type);
  const document = data ?? legal[type];
  return (
    <ScreenWrapper>
      <AppHeader
        title={document.title}
        subtitle={t('Sample legal content')}
        onBack={navigation.goBack}
      />
      {document.paragraphs.map(paragraph => (
        <AppText key={paragraph}>{paragraph}</AppText>
      ))}
    </ScreenWrapper>
  );
}
