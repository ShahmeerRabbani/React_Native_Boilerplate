---
title: Introduction
slug: /getting-started
---

# Introduction

React Native Boilerplate Template is a starting point for iOS and Android apps written in TypeScript. Authentication, navigation, data fetching and the common UI pieces are already connected, so you can begin with your own screens.

## Goals

- **Simple:** standard libraries, used the way their own docs describe.
- **Typed:** routes, API responses and forms are typed.
- **Separated:** screens, API calls, state and UI components live in different folders.

## Features

| Feature | Description |
| --- | --- |
| [Navigation](./04-guides/01-navigation.md) | Onboarding, auth, verification and tab flows |
| [Data fetching](./04-guides/02-data-fetching.md) | Redux Toolkit and RTK Query with a mock API |
| [Theming](./04-guides/03-theming.md) | Light, dark and system appearance |
| [Storage](./04-guides/05-storage.md) | Keychain for credentials, Async Storage for preferences |
| [Components](./04-guides/07-components.md) | Inputs, buttons, cards and skeleton loaders |

## Main dependencies

- React Native 0.89.1
- React 19.3.0
- Redux Toolkit 2.16.0
- React Navigation 7
- React Hook Form 7 and Zod 4
- Reanimated 4

## Placeholders to connect

- Google, Facebook, Apple and phone sign-in show an alert.
- "Remember me" is visual only.
- Delete account shows an alert. There is no endpoint for it.

:::note

Home, Search, Order, Favorite and Item details are wireframe screens. They show layout only and do not load data.

:::
