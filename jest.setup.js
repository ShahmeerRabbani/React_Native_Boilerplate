jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock'),
);
jest.mock('react-native-gesture-handler', () => {
  const { View: GestureView } = require('react-native');
  const gesture = {
    activeOffsetX: () => gesture,
    failOffsetY: () => gesture,
    runOnJS: () => gesture,
    onEnd: () => gesture,
  };
  return {
    GestureHandlerRootView: GestureView,
    GestureDetector: GestureView,
    Gesture: { Pan: () => gesture },
  };
});
jest.mock('react-native-reanimated', () => {
  const { useRef } = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    FadeIn: { duration: () => undefined },
    Easing: { linear: value => value },
    ReduceMotion: { System: 'system' },
    cancelAnimation: () => {},
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => true,
    useSharedValue: value => useRef({ value }).current,
    withRepeat: value => value,
    withTiming: value => value,
  };
});
jest.mock('react-native-fast-image', () => ({
  __esModule: true,
  default: require('react-native').View,
}));
jest.mock('react-native-keychain', () => {
  const records = new Map();
  return {
    ACCESSIBLE: { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'unlocked' },
    getGenericPassword: async ({ service }) => records.get(service) || false,
    setGenericPassword: async (username, password, { service }) => {
      records.set(service, { username, password });
      return { service };
    },
    resetGenericPassword: async ({ service }) => records.delete(service),
  };
});
/* eslint-env jest */

// Animation frames may still resolve after a renderer unmounts. Use the clock
// directly so their cleanup does not depend on a live Jest environment.
global.requestAnimationFrame = callback =>
  setTimeout(() => callback(Date.now()), 0);
global.cancelAnimationFrame = clearTimeout;
jest.mock('react-native-permissions', () =>
  require('react-native-permissions/mock'),
);
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
  launchImageLibrary: jest.fn(),
}));
jest.mock('@notifee/react-native', () =>
  require('@notifee/react-native/jest-mock'),
);
