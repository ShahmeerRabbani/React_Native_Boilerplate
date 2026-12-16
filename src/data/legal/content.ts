import type { LegalContent, LegalType } from '../../types/models';

export const legal: Record<LegalType, LegalContent> = {
  terms: {
    title: 'Terms & Conditions',
    paragraphs: [
      'Sample content for this starter app. Replace it with terms appropriate for your product before release.',
      'The demo is provided for evaluation. Account actions, preferences, and activity may reset when the demo session ends.',
      'Use the demo credentials and sample data while reviewing this template.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'Sample content for this starter app. Replace it with a policy that reflects your actual data practices before release.',
      'The starter stores onboarding and appearance on this device. Session restoration uses the operating system credential store.',
      'The demo does not send account details to an external server. A live deployment needs its own disclosures and controls.',
    ],
  },
};
