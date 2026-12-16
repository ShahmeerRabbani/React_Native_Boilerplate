import { useState } from 'react';
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppText } from '../../components/ui/AppText';
import { Options } from '../../components/ui/Controls';
import { Row } from '../../components/ui/Wireframe';

const tabs = ['Ongoing', 'History'] as const;

export function ActivityPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Ongoing');
  return (
    <ScreenWrapper tab>
      <AppText variant="title" accessibilityRole="header">
        Orders
      </AppText>
      <Options values={tabs} selected={tab} onChange={setTab} />
      {[0, 1, 2, 3].map(slot => (
        <Row key={slot} onPress={() => {}} />
      ))}
    </ScreenWrapper>
  );
}
