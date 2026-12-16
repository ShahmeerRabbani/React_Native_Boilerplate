---
title: Installation
---

# Installation

## Requirements

- Node.js 22.11 or later
- A [React Native environment](https://reactnative.dev/docs/set-up-your-environment)
- iOS: macOS with Xcode and CocoaPods
- Android: minimum SDK 24, target SDK 37

## Create a project

This installs the dependencies too. Answer `y` when asked to install CocoaPods (iOS).

```bash title="terminal"
npx @react-native-community/cli@21.1.2 init MyApp --template react-native-template-rtk-boilerplate --skip-spm
cd MyApp
```

## Run the project

If you skipped CocoaPods, install the iOS dependencies first:

```bash title="terminal"
bundle install
cd ios && bundle exec pod install && cd ..
```

Start Metro:

```bash title="terminal"
npm start
```

Then, in another terminal:

```bash title="terminal"
npm run ios
# or
npm run android
```

## Demo account

The app starts in mock mode, so no backend is needed.

| Field | Value |
| --- | --- |
| Email | `demo@example.com` |
| Password | `Demo@123` |
| OTP | `123456` |

:::tip

Development builds show onboarding on every reload. Change this in `src/navigation/AuthInitializer.tsx`.

:::
