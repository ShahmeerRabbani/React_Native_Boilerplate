---
title: Debugging
---

# Debugging

| Problem | Fix |
| --- | --- |
| "Unable to resolve module" | Run `npm start -- --reset-cache` |
| CocoaPods mismatch | Run `cd ios && bundle exec pod install`, then open the `.xcworkspace` |
| Android build error | Run the Gradle task again with `--stacktrace` |
| Unsure about the setup | Run `npx react-native doctor` |

## Logs

- Android: `adb logcat`
- iOS: Xcode build and device logs

## Checks

```bash title="terminal"
npm run check
```

This runs the security scan, ESLint, TypeScript, Jest and `npm audit`.
