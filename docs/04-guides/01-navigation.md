---
title: Navigation
---

# Navigation

The app uses [React Navigation](https://reactnavigation.org/) with one `NavigationContainer`.

## How screens are chosen

The session phase in Redux decides what is shown. You do not navigate to the sign-in screen by hand after a logout.

| Phase | Screens |
| --- | --- |
| Restoring session | Skeleton |
| Signed out, first launch | Onboarding |
| Signed out | Sign in, sign up, password reset |
| Unverified or profile incomplete | OTP, complete profile |
| Signed in | Tabs and detail screens |

## Add a screen

Add its params in `src/navigation/types.ts`:

```ts
export type ProtectedParams = {
  Tabs: undefined;
  Cart: undefined;
};
```

Add it to the navigator's route array:

```ts title="src/navigation/ProtectedNavigator.tsx"
const routes: RouteConfig<ProtectedParams>[] = [
  { name: 'Tabs', component: BottomTabNavigator },
  { name: 'Cart', component: CartPage },
];
```

## Tabs

`BottomTabNavigator.tsx` defines five tabs: Home, Search, Order, Favorite and Profile. Their labels and icons are in the `tabs` object. The route names behind Search, Order and Profile are `Explore`, `Activity` and `Settings`.

## Navigate from outside React

```ts
import { navigationRef } from './navigation/navigationRef';

if (navigationRef.isReady()) {
  // navigate here, for example from a push notification
}
```
