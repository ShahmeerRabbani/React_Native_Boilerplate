---
title: Beta Build
---

# Beta Build

## Before building

1. Set your application ID in `android/app/build.gradle`.
2. Set your bundle identifier in Xcode.
3. Set the version: `versionCode` and `versionName` for Android, `MARKETING_VERSION` for iOS.
4. Run `npm run check`.

## Android

Add your release signing configuration first. The template does not include one. Then:

```bash title="terminal"
cd android && ./gradlew bundleRelease
```

The bundle is written to `android/app/build/outputs/bundle/release/`. Upload it to a Play Console testing track.

## iOS

Open `ios/*.xcworkspace` in Xcode, choose your signing team, then use **Product → Archive** and upload to TestFlight.

:::danger

Never commit release keystores, certificates or passwords.

:::
