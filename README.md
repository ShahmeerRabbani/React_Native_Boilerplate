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
