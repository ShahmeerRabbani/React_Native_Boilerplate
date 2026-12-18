# Technical decisions

## Keep the app and distribution manifests separate

The root app is private and runnable. A staging script adds the Community CLI config and packages a set of app files with the distribution manifest. This gives the template one editable source tree and leaves generated build output, local configuration, installed dependencies, and signing files out of the release.

## Ship a pinned npm tree

The release carries the root lockfile as `npm-shrinkwrap.json` because npm omits `package-lock.json` from packed contents. Generated apps can use `npm ci` and `npm audit` immediately. The template is tested with npm.

## Keep startup checks local

Startup scans source and visible processes using Node and OS tools. Registry advisory lookups run through the separate audit command so app startup works offline. The quality gate fails on high or critical advisories and asks maintainers to review lower-severity results.

## Use local debug signing

Android uses the standard local debug keystore. Configure production signing through the app's release environment before distributing Android builds.

## Keep agent skills project-scoped

PONYTAIL and RTK are instruction files. The package installs them in the app's `.agents/skills/` directory. RTK is optional local development tooling.

## Use React Navigation and the React Native New Architecture

Keep React Native 0.89.1 and React 19.3.0. Use stable React Navigation 7 stacks and tabs and Screens 4.31.0 for React Native 0.89. Android restores native fragments with the Screens fragment factory. Use Gesture Handler for onboarding swipes. Reanimated 4.8.1 declares Worklets 0.14.x and React Native 0.87–0.89 compatibility. Its Worklets Babel plugin runs last. [Navigation installation](https://reactnavigation.org/docs/getting-started/), [Reanimated compatibility](https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility/)

## Use the original FastImage and Reanimated skeletons

Use `react-native-fast-image` 10.11.0 as requested. This major targets React 19 and New Architecture React Native 0.83 or later. Use bundled artwork and initials for the demo. The optional public URL image path follows HTTP cache policy. Keep private image handling specific to each product. Reanimated already supplies animation and reduced-motion support for skeletons. The alternative skeleton package adds masked-view and gradient peers that this starter does not need. [FastImage upstream](https://github.com/DylanVann/react-native-fast-image)

## Keep secure session lifecycle separate from server cache

Use Keychain service names per API mode, an in-memory access token, an RTK Query refresh mutex, and generation checks around credential updates and protected requests. Use the same refresh path in mock and live modes. Reset challenges are isolated from the authenticated session flow. AsyncStorage holds onboarding, appearance and language only, and the mock server keeps editable account data in memory.

## Resolved app dependencies

| Area | Exact versions |
| --- | --- |
| Navigation | `@react-navigation/native` 7.5.3, `@react-navigation/native-stack` 7.21.2, `@react-navigation/bottom-tabs` 7.22.1, `react-native-screens` 4.31.0, `react-native-safe-area-context` 5.11.1 |
| Gestures and animation | `react-native-gesture-handler` 3.5.1, `react-native-reanimated` 4.8.1, `react-native-worklets` 0.14.2 |
| State and requests | `@reduxjs/toolkit` 2.16.0, `react-redux` 9.3.1, `async-mutex` 0.5.0, `@react-native-community/netinfo` 12.1.2 |
| Forms | `react-hook-form` 7.93.0, `zod` 4.6.7, `@hookform/resolvers` 7.0.21 |
| Storage | `react-native-keychain` 11.0.0, `@react-native-async-storage/async-storage` 3.2.1 |
| Artwork and icons | `react-native-fast-image` 10.11.0, `lucide-react-native` 1.93.0, `react-native-svg` 15.16.2 |

The resolved lockfile lists the existing optional `fsevents` install hook. The registry audit reported moderate advisories in the existing Jest/ESLint `glob` tree and in the SVG package's `css-select` → `css-what` tree. The app supplies local icons and bundled artwork. Review those dependencies and avoid feeding untrusted SVG markup or selectors through React Native SVG. [Glob advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), [CSS selector advisory](https://github.com/advisories/GHSA-4x64-245j-54h4)

Metro uses `@babel/plugin-transform-export-namespace-from` 7.29.17 before the Worklets plugin for Zod 4's namespace exports. Lucide icons use per-icon imports to keep the bundle focused on the icons used by this app.

## Bundle original artwork

The built-in ImageGen tool created three wide editorial images for onboarding, cards, and demo avatars. The shared prompt used tactile architectural still lifes on navy backgrounds, with centered cobalt forms and no type, logos, or interfaces. The individual prompts used a cobalt and sandstone portal, a glass spiral over pale terraces, and a paper orbit with an ivory sphere. The optimized JPEG files are [discover.jpg](src/assets/images/discover.jpg), [terraces.jpg](src/assets/images/terraces.jpg), and [orbit.jpg](src/assets/images/orbit.jpg).

## Local UI and photo selection

Keep one dictionary per language under `src/translations/`. Derive the TypeScript key union from `en.js` so existing English lookup keys keep working when display copy changes. Keep server text unchanged unless it matches a bundled onboarding message. Use react-native-toast-message with a single safe-area-aware host and named helpers. Toast notices replace the current notice and expire after 3.5 seconds.

Use the system gallery picker and request camera access on demand. The iOS build includes Camera, PhotoLibrary, Microphone and SpeechRecognition handlers. Voice input checks microphone access first. The system image picker skips broad library permission. Android legacy storage prompts are limited to API 28 and earlier for shared media writes. Local photo URIs belong to the mock session. Live profiles need an upload endpoint and a durable avatar identifier before enabling photo selection.

## Notification lifecycle

Keep local notifications available without Firebase credentials. Native autolinking and the JavaScript service share platform flags. Pin React Native Firebase app and messaging at 24.1.0 for the Node 22 starter and Notifee at 9.1.8. Background handlers register once at entry. Session listeners run inside the protected navigator when preferences allow delivery. Route taps through an allowlist. Leave account-specific backend actions to the app that owns the API.

Firebase's web Firestore dependency requests an older gRPC client. Scope the npm override for `@grpc/grpc-js` 1.14.7 to `@firebase/firestore` to address the high audit findings while keeping Node 22 compatibility. Review this override on Firebase upgrades. The starter uses native messaging and does not initialize Firestore.

## Android release size

Release builds use R8 with resource shrinking and produce one APK per CPU type listed in `reactNativeArchitectures`. Bundle builds skip ABI splits because Google Play splits them. The root Gradle file raises every library to the project compileSdk, since `react-native-image-picker` pins 35 while its `fbjni` dependency needs 36 or later.
