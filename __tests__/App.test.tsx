/** @format */

import React from 'react';
import ReactTestRenderer, {
  type ReactTestRenderer as Renderer,
} from 'react-test-renderer';
import App from '../src/App';
import { baseApi } from '../src/api/baseApi';
import { apiConfig } from '../src/config/api';
import { store } from '../src/redux/store';
import { readPreferences } from '../src/storage/preferences';

test('renders first-launch onboarding and persists the Skip action', async () => {
  apiConfig.mockDelayMs = 0;
  let screen!: Renderer;
  await ReactTestRenderer.act(async () => {
    screen = ReactTestRenderer.create(<App />);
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
