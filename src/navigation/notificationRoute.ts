import type { TabParams } from './types';
export function notificationRoute(
  data: Record<string, unknown>,
):
  | { screen: 'ItemDetail'; id: string }
  | { screen: keyof TabParams }
  | undefined {
  switch (data.screen) {
    case 'ItemDetail': {
      const id = data.id;
      if (typeof id === 'string' && /^[\w-]{1,128}$/.test(id))
        return { screen: 'ItemDetail', id };
      return undefined;
    }
    case 'Home':
    case 'Explore':
    case 'Activity':
    case 'Favorite':
    case 'Settings':
      return { screen: data.screen };
    default:
      return undefined;
  }
}
