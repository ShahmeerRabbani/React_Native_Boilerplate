import type { ImageSourcePropType } from 'react-native';

export const welcomeConfig = {
  showWelcomeScreen: true,
  // Set to require('../assets/images/welcome.png') when the artwork is available.
  artwork: undefined as ImageSourcePropType | undefined,
  repository: 'https://github.com/ShahmeerRabbani/React_Native_Boilerplate',
  documentation: 'https://shahmeerrabbani.github.io/React_Native_Boilerplate/',
  author: 'Shahmeer Rabbani',
};
