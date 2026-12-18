# Project memory

- NativeTemplate is a bare React Native 0.89.1 and React 19.3.0 starter for Android and iOS. It uses the New Architecture, Node.js 22.11 or later, npm, and CocoaPods.
- `index.js` registers `src/App.tsx`. The app wraps the typed navigator in the Gesture Handler, Safe Area and Redux providers.
- First launch shows Welcome before onboarding. Configure the creator, links, optional artwork and visibility in `src/config/welcome.ts`. Returning guests see the auth stack. Verification, profile completion and registration success guard access to the Home, Explore, Activity, Favorite and Settings tabs. Legal pages are available from guest signup and signed-in settings.
- One RTK Query API owns server caches. Feature services inject endpoints. AsyncStorage holds onboarding, local appearance and language. Keychain or Keystore holds the active mode's refresh credential. Access tokens are in memory.
- Mock mode is the development default. Use `demo@example.com` with password `Demo@123` and registration or reset code `123456`. Use fictional data in the demo. See [WORKFLOWS.md](WORKFLOWS.md#mock-data-and-live-api) for restart behavior and the live contract.
- The npm distribution has a separate manifest in `packaging/package.json`. The previously built tarball predates this app phase. npm uses `package-lock.json` in this source project.
- RTK command filtering is optional local tooling. Redux Toolkit is an application dependency.

Record stable facts here and technical decisions in [DECISIONS.md](DECISIONS.md).

- The Profile tab offers English, Spanish, French and Arabic. `src/i18n/i18n.js` registers the separate dictionaries in `src/translations/`. Shared services in `src/services/` handle toast notices, single-photo selection and permissions for camera, library, microphone, speech and legacy Android storage. Mock profiles can use a temporary local photo.
- Notifee handles local notifications. Firebase messaging is opt-in per platform via `npm run firebase:setup` and `notifications.json`. The mock Profile switch starts off and reveals a local test button after opt-in. See WORKFLOWS.md for the required per-app Firebase files and token API integration.
