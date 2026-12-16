# Workflows

## Development

1. Review `AGENTS.md` and run `node scripts/security-scan.cjs` before setup. Use a terminal with process visibility.
2. Use Node.js 22.11 or later. Review dependency lifecycle hooks before `npm ci`. Use `npm ci --ignore-scripts` for initial dependency inspection when the tree is unfamiliar.
3. For iOS, run `bundle install` and `cd ios && bundle exec pod install` from the project root on macOS. Open the generated `.xcworkspace` for Xcode builds.
4. Start Metro with `npm start`. Run `npm run android` or `npm run ios` in another terminal.

## Testing

- Run `npm run check` for security scanning, lint, type checking, Jest, and dependency audit.
- Run specific checks with `npm run lint`, `npm run typecheck`, or `npm test -- --runInBand --watchman=false`.
- Smoke-test startup on both native platforms for changes to project wiring, permissions, or build configuration. Retain the first actionable error and platform details when a check fails.

## Debugging

- Confirm Node and the native SDK configuration with `npx react-native doctor` after the startup review.
- Use `npm start -- --reset-cache` for stale Metro transforms. On Android, read the emulator or device logs with `adb logcat`. On iOS, use Xcode's build and device logs.
- For a CocoaPods mismatch, run `bundle exec pod install` from `ios/` and confirm that Xcode opened the workspace. For Android build errors, rerun the failing Gradle task with `--stacktrace` from `android/`.

## Security review

`npm run security:scan` reads the project text tree and sees visible process command lines on macOS, Linux, or Windows. It reports indicator names and locations or PIDs. It inventories binaries and skips installed dependencies, generated output, and VCS internals. A positive match needs human review. Custom registries and alternate dependency sources need a reviewed scanner policy change.

The process check looks for named indicators in a point-in-time inventory. Use OS security tooling for deeper host investigation and binary verification. Restricted terminals may hide or block the process inventory. Retry in an approved terminal with visibility. For static checks in restricted environments, run `npm run security:scan -- --source-only` and record the missing process coverage.

Run `npm run security:audit` with registry access. It submits dependency metadata and reports known npm advisories. Review the full report and use platform-appropriate tools to review Gradle, CocoaPods, and Ruby dependencies when those change. [npm audit documentation](https://docs.npmjs.com/getting-started/running-a-security-audit/)

## Template release

1. In the template source, run `npm run check` and review the release name, version, and license in `packaging/package.json`.
2. Run `npm run template:pack`, inspect the archive with `tar -tzf <tarball>`, and confirm that secrets, installed dependencies, generated folders, and signing keys are absent.
3. In a scratch directory, scaffold an app using the tarball as shown in `README.md`. Scan the generated app, run `npm ci` and `npm run check`, then verify the Android and iOS debug builds in their SDK environments.
4. With release authorization, publish the verified tarball with `npm publish <tarball>`. Confirm the name and version with `npm view <package>@<version> version`.

## App deployment

Set unique Android and iOS identifiers and version numbers. Configure production signing through the release environment, run quality and native smoke tests, then produce an Android App Bundle with Gradle and an iOS archive with Xcode. Upload to Play Console or App Store Connect after release authorization.

## App routes and smoke tests

- Fresh install opens the three onboarding pages. Swipe or use Back and Next. Skip or Get started saves completion. Relaunch to confirm a guest starts at Login.
- Login with `demo@example.com` and `Demo@123`, or create a fictional account. Registration uses code `123456`, then profile completion and a single success screen. Sign in again to resume pending verification or profile completion.
- In Forgot password, request a reset code and use `123456` before setting a new password. Verify the old password is rejected. Request a new code after expiry or too many incorrect attempts.
- On Home, pull to refresh and open a featured item. In Explore, search, change category and scroll or tap Load more. In Activity, filter unread and tap a row to toggle its read status. In Settings, edit your profile, change appearance and notifications, open both legal samples and confirm sign-out.
- Use Android hardware back and iOS back gestures on nested pages. After logout, verify that back navigation cannot reopen private screens. This starter registers no external linking routes. Add a guarded linking policy if you add deep links.
- For iOS, run `cd ios && bundle exec pod install`, then build the workspace for Simulator or run `npm run ios`. For Android, install the SDK/build-tools and NDK versions declared in `android/build.gradle`, then run `cd android && ./gradlew :app:assembleDebug` and `npm run android` from the project root with a connected emulator or device.
- Use Xcode's standard Simulator signing for the iOS smoke run. Keychain access failed with signing disabled and worked after installing the locally signed build.
- Run the Jest suite with `npm test -- --ci --runInBand --watchman=false`. The tests exercise route decisions, onboarding persistence, registration and reset, secure restore, cache invalidation, and concurrent refresh and logout behavior.

## Mock data and live API

The default mock transport runs locally. Edit `src/config/api.ts` to adjust the delay or select a deterministic development scenario such as `offline`, `server-error`, `empty` or `expired-refresh`. Onboarding and legal sample content have bundled fallbacks. Clear app storage and its Keychain/Keystore entry to reset persisted preferences and the demo session. Test code can call `resetMockDatabase()` to reset in-memory fixtures.

Onboarding and appearance survive restarts. The mock Keychain credential can restore a demo session or the last registration phase. Profile edits, new passwords, activity updates and notification changes reset with the in-memory mock database. A newly registered user restored after a cold restart can complete the current mock session, but should create a fresh fictional account after sign-out. Use a live backend for durable accounts.

Set `mode: 'live'` and supply an HTTPS `baseUrl` for an implementation of this contract. Live mode uses its own credential namespace, bearer access tokens, and refresh-token rotation. The live integration requires a backend contract test before deployment.

| Route | Methods and payloads |
| --- | --- |
| `/auth/register`, `/auth/login` | POST registration or sign-in fields. Return access and refresh credentials, phase, and challenge metadata when pending. |
| `/auth/verify-otp`, `/auth/resend-otp` | POST challenge ID with code for verification or purpose for resend. Resend returns replacement ID, expiry and cooldown. |
| `/auth/forgot-password`, `/auth/verify-reset-otp`, `/auth/reset-password` | POST email, then challenge ID and code, then the returned short-lived proof and replacement password. Use generic forgot responses. |
| `/auth/refresh-token`, `/auth/session`, `/auth/logout` | POST refresh token with rotation, GET session phase, POST logout with the access bearer. |
| `/user/profile`, `/settings` | GET data or PATCH profile fields and preferences. |
| `/home`, `/explore`, `/explore/:id` | GET feed, search and category filters with zero-based pagination, or item detail. |
| `/activities`, `/activities/:id` | GET list with read filter or PATCH read status. |
| `/content/onboarding`, `/content/legal/:type` | GET three onboarding records and a legal document. |

Use HTTP status codes with a JSON `message` field for errors. Match the request and response types in `src/services/` and `src/types/models.ts`. Replace bundled sample legal content before release.
