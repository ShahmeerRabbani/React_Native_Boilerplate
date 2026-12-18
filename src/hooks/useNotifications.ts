import { useEffect, useRef } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { baseApi } from '../api/baseApi';
import { useLanguage } from '../i18n';
import { notificationRoute } from '../navigation/notificationRoute';
import type { ProtectedParams } from '../navigation/types';
import { useAppDispatch } from '../redux/hooks';
import { settingsApi } from '../services/settingsApi';
import {
  clearNotificationsOnLogout,
  initNotifications,
  teardownNotifications,
} from '../services/NotificationService';
import { toast } from '../services/toast';

export function useNotifications(
  stack: NativeStackNavigationProp<ProtectedParams, 'Tabs'>,
) {
  const dispatch = useAppDispatch();
  const enabled = settingsApi.useSettingsQuery().data?.notifications;
  const { t } = useLanguage();
  const failure = useRef(t('Notifications unavailable'));
  failure.current = t('Notifications unavailable');
  useEffect(() => {
    if (enabled === undefined) return;
    const onError = () => toast.error(failure.current);
    if (!enabled) {
      clearNotificationsOnLogout().catch(onError);
      return;
    }
    initNotifications({
      onError,
      onMessage: () => {
        dispatch(baseApi.util.invalidateTags(['Activity', 'Home']));
      },
      onPress: data => {
        const route = notificationRoute(data);
        if (!route) return;
        if (route.screen === 'ItemDetail')
          stack.navigate('ItemDetail', { id: route.id });
        else stack.navigate('Tabs', { screen: route.screen });
      },
    }).catch(onError);
    return teardownNotifications;
  }, [dispatch, enabled, stack]);
}
