/** @format */

import React from 'react';
import ReactTestRenderer, {
  type ReactTestRenderer as Renderer,
} from 'react-test-renderer';
import App from '../src/App';
import { baseApi } from '../src/api/baseApi';
import { apiConfig } from '../src/config/api';
import { store } from '../src/redux/store';
import { readPreferences, saveLanguage } from '../src/storage/preferences';

test('renders first-launch onboarding and persists the Skip action', async () => {
  apiConfig.mockDelayMs = 0;
  let screen!: Renderer;
  await ReactTestRenderer.act(async () => {
    screen = ReactTestRenderer.create(<App />);
  });
  const start = screen.root
    .findAllByProps({ accessibilityLabel: 'Get started' })
    .find(instance => typeof instance.props.onPress === 'function');
  expect(start).toBeDefined();
  await ReactTestRenderer.act(async () => {
    start!.props.onPress();
  });
  const skip = screen.root
    .findAllByProps({ accessibilityLabel: 'Skip' })
    .find(instance => typeof instance.props.onPress === 'function');
  expect(skip).toBeDefined();
  await ReactTestRenderer.act(async () => {
    skip!.props.onPress();
  });
  expect((await readPreferences()).onboarded).toBe(true);
  expect(
    screen.root.findAllByProps({ accessibilityLabel: 'Sign in' }).length,
  ).toBeGreaterThan(0);
  await ReactTestRenderer.act(async () => {
    screen.unmount();
  });
  store.dispatch(baseApi.util.resetApiState());
});

test.each([
  ['es', 'Empezar'],
  ['ar', 'ابدأ الآن'],
] as const)(
  'restores %s before showing the welcome page',
  async (language, label) => {
    apiConfig.mockDelayMs = 0;
    await saveLanguage(language);
    let screen!: Renderer;
    await ReactTestRenderer.act(async () => {
      screen = ReactTestRenderer.create(<App />);
    });
    try {
      expect(
        screen.root.findAllByProps({ accessibilityLabel: label }).length,
      ).toBeGreaterThan(0);
    } finally {
      await ReactTestRenderer.act(async () => {
        screen.unmount();
      });
      await saveLanguage('en');
      store.dispatch(baseApi.util.resetApiState());
    }
  },
);
