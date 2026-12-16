# Project memory

- NativeTemplate is a bare React Native 0.89.1 and React 19.3.0 starter for Android and iOS. It uses the New Architecture, Node.js 22.11 or later, npm, and CocoaPods.
- `index.js` registers `src/App.tsx`. The app wraps the typed navigator in the Gesture Handler, Safe Area and Redux providers.
- First launch shows onboarding. Returning guests see the auth stack. Verification, profile completion and registration success guard access to the Home, Explore, Activity and Settings tabs. Legal pages are available from guest signup and signed-in settings.
- One RTK Query API owns server caches. Feature services inject endpoints. AsyncStorage holds onboarding and local appearance. Keychain or Keystore holds the active mode's refresh credential. Access tokens are in memory.
- Mock mode is the development default. Use `demo@example.com` with password `Demo@123` and registration or reset code `123456`. Use fictional data in the demo. See [WORKFLOWS.md](WORKFLOWS.md#mock-data-and-live-api) for restart behavior and the live contract.
- The npm distribution has a separate manifest in `packaging/package.json`. The previously built tarball predates this app phase. npm uses `package-lock.json` in this source project.
- RTK command filtering is optional local tooling. Redux Toolkit is an application dependency.

Record stable facts here and technical decisions in [DECISIONS.md](DECISIONS.md).
