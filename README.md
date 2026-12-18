![License](https://img.shields.io/badge/license-MIT-green) ![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue) ![React Native](https://img.shields.io/badge/React%20Native-0.89-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6)

# React Native Boilerplate Template

**Create an app** (this is a template, so don't use `npm i`):

```sh
npx @react-native-community/cli@21.1.2 init MyApp --template react-native-template-rtk-boilerplate --skip-spm
```

A React Native boilerplate for iOS and Android with TypeScript, so you can start a new app with the groundwork done.

- Redux Toolkit and RTK Query, with a mock API you can swap for your backend
- Authentication: sign in, sign up, OTP, password reset, secure session restore
- React Navigation: onboarding, auth, verification and tab flows
- React Hook Form with Zod, light and dark theme, skeleton loaders
- ESLint, TypeScript, Jest, dependency audit and security scan

Home, Search, Order and Favorite are wireframe screens, ready for your own content.

## Requirements

Node.js 22.11 or later and a [React Native environment](https://reactnative.dev/docs/set-up-your-environment). iOS needs macOS with Xcode.

## Quick start

```sh
npx @react-native-community/cli@21.1.2 init MyApp --template react-native-template-rtk-boilerplate --skip-spm
cd MyApp
npm start
```

Then, in another terminal, run `npm run ios` or `npm run android`.

Demo login: `demo@example.com` / `Demo@123`, OTP `123456`.

## Documentation

- [Documentation website](https://shahmeerrabbani.github.io/React_Native_Boilerplate/): structure, RTK Query, navigation, components and theming
- [Workflows](WORKFLOWS.md): development, debugging, release and the API contract

## License

[MIT](LICENSE)

## Language, toasts and images

Choose English, Español, Français or العربية (right to left) in Profile. The app remembers the selection on this device. Each language has its own file under `src/translations/` (`en.js`, `ar.js`, `es.js`, `fr.js`). Register dictionaries in `src/i18n/i18n.js`. English is the fallback. Backend messages and sample legal documents retain their source language.

- Use `const { t } = useLanguage()` in a screen and call `toast.success(t('Profile saved'))` after a successful save. Import `showSuccess`, `showError` or `showInfo` from `src/services/toast` for simple calls such as `showSuccess("Saved", "Profile")`. The optional second argument sets the title. The global service also supports `error`, `info` and `dismiss`.
- Call `await pickImage('gallery')` or `await pickImage('camera')` from `src/services/imagePicker.ts`. Handle the selected, cancelled and permission results and catch native errors. The camera flow checks access through `checkAndRequest('camera', language)`.
- Try the picker in Profile → Personal information in mock mode. Live apps should upload the image and store a server identifier before enabling this UI. Local file URIs are temporary.

### Permission helpers

Import helpers from `src/services/permissions`. Pass the current `language` from `useLanguage()` for translated settings prompts. The default is English.

```tsx
const { language } = useLanguage();
async function startVoiceInput() {
  if (!(await requestVoicePermissions(language))) return;
  // Start your speech recognizer here.
}
```

- Use `checkCameraPermission()` and `checkMicrophonePermission()` for silent status checks. The existing `permissionManager` API remains available.
- Use `requestCameraPermission`, `requestMicrophonePermission` or `requestSpeechRecognitionPermission` for individual actions. The boolean helpers show a settings prompt if blocked.
- Reserve `requestGalleryPermission` for direct iOS library access. Limited access counts as success. The Android system picker needs no library prompt.
- Use `requestStorageWritePermission` for legacy Android shared media writes through API 28. Use scoped storage on newer releases. A skipped prompt does not grant arbitrary filesystem access.

## Notifications

Local notifications work without a Firebase project. Rebuild the native app, sign in to the demo, open Profile, turn on Notifications and allow the system prompt. Tap **Send test notification**. Tapping the banner should open the Order tab.

```ts
import { displayNotification } from './src/services/NotificationService';

await displayNotification({
  notification: { title: 'Order ready', body: 'Tap to view orders' },
  data: { screen: 'Activity' },
});
```

Firebase Cloud Messaging is optional. For Android, put your app’s `google-services.json` in `android/app/`. For iOS, add `GoogleService-Info.plist` to `ios/<AppName>/` and the Xcode app target. Run `npm run firebase:setup` to enable the platforms whose files are present. Run CocoaPods for iOS and rebuild the configured apps. iOS push also needs APNs and signing capabilities. See [the setup and device checks](WORKFLOWS.md#firebase-cloud-messaging). The starter has no device registration endpoint. Connect the token callback to your API before sending account-specific pushes.
