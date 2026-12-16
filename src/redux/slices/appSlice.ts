import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Appearance } from '../../types/models';

export const appSlice = createSlice({
  name: 'app',
  initialState: {
    onboarded: false,
    appearance: 'system' as Appearance,
    online: true,
  },
  reducers: {
    setOnboarded(state, { payload }: PayloadAction<boolean>) {
      state.onboarded = payload;
    },
    setAppearance(state, { payload }: PayloadAction<Appearance>) {
      state.appearance = payload;
    },
    setOnline(state, { payload }: PayloadAction<boolean>) {
      state.online = payload;
    },
  },
});
export const { setOnboarded, setAppearance, setOnline } = appSlice.actions;
