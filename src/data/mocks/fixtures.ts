import type { Activity, Item } from '../../types/models';

export const onboarding = [
  {
    title: 'Connect with Potential Investors',
    detail:
      'Discover high-potential businesses and connect with passionate founders ready to grow.',
    art: 0,
  },
  {
    title: 'Track Business Growth and Funding Opportunities',
    detail:
      'Helps both founders and investors to stay updated with potential growth milestones and new opportunities.',
    art: 1,
  },
  {
    title: 'Showcase Your Business with Videos',
    detail:
      'Videos give a personal touch and make your pitch more engaging and memorable for investors.',
    art: 2,
  },
];

const entries = [
  [
    'Field notes',
    'Guides',
    'Small ways to make your everyday workspace work better.',
  ],
  [
    'A quieter start',
    'Wellbeing',
    'Build a morning routine with room for a little breathing space.',
  ],
  [
    'Blue hour',
    'Design',
    'Explore the relationship between contrast, texture, and light.',
  ],
  [
    'The weekend edit',
    'Guides',
    'A short list of ideas to help you make the most of your downtime.',
  ],
  [
    'Slow down',
    'Wellbeing',
    'A practical guide to creating a less distracting environment.',
  ],
  [
    'Shape and space',
    'Design',
    'See what happens when simple forms meet generous space.',
  ],
  [
    'Good beginnings',
    'Guides',
    'An approachable checklist for starting a new project.',
  ],
  [
    'A little reset',
    'Wellbeing',
    'A few reminders for taking a restorative break.',
  ],
  [
    'Useful details',
    'Design',
    'A collection of small decisions that make interfaces easier to use.',
  ],
];

export const items: Item[] = entries.map(
  ([title, category, summary], index) => ({
    id: String(index + 1),
    title,
    category,
    summary,
    art: index % 3,
  }),
);
export const activities: Activity[] = [
  {
    id: 'welcome',
    title: 'Welcome to your workspace',
    detail: 'Your starter feed is ready to explore.',
    read: false,
  },
  {
    id: 'featured',
    title: 'New picks are available',
    detail: 'Browse the latest guides and design notes.',
    read: false,
  },
  {
    id: 'preferences',
    title: 'Make the app yours',
    detail: 'Set your appearance preference in Settings.',
    read: true,
  },
];
