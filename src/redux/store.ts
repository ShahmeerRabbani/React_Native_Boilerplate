import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import { baseApi } from '../api/baseApi';
import { appSlice, setOnline } from './slices/appSlice';
import { authSlice } from './slices/authSlice';

export function createAppStore() {
  return configureStore({
    reducer: {
      auth: authSlice.reducer,
      app: appSlice.reducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(baseApi.middleware),
    devTools: false,
  });
}
export const store = createAppStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export function connectMobileListeners(dispatch: AppDispatch) {
  return setupListeners(dispatch, (send, actions) => {
    const focus = AppState.addEventListener('change', state => {
      send(state === 'active' ? actions.onFocus() : actions.onFocusLost());
    });
    let online: boolean | undefined;
    const network = NetInfo.addEventListener(state => {
      if (state.isConnected === null && state.isInternetReachable === null)
        return;
      const reachable =
        state.isConnected !== false && state.isInternetReachable !== false;
      if (online === reachable) return;
      online = reachable;
      send(setOnline(reachable));
      send(reachable ? actions.onOnline() : actions.onOffline());
    });
    return () => {
      focus.remove();
      network();
    };
  });
}
