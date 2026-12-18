module.exports = {
  preset: '@react-native/jest-preset',
  transform: { '^.+\\.mjs$': 'babel-jest' },
  setupFilesAfterEnv: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native[^/]*|@notifee|@react-navigation|@reduxjs/toolkit|react-redux|immer|redux|reselect|redux-thunk|@standard-schema|@hookform/resolvers|lucide-react-native|react-native-[^/]+|@floating-ui)/)',
  ],
};
