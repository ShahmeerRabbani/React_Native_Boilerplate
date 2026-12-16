module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['**/build/', '**/Pods/', 'vendor/', '.ruby-lsp/', 'dist/'],
  overrides: [
    {
      files: ['*.cjs'],
      env: { node: true },
      parserOptions: { ecmaVersion: 2022 },
    },
  ],
};
