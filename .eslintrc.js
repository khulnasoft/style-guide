module.exports = {
  extends: ['./eslint/node'],
  // Fixture files intentionally violate the configs they test.
  ignorePatterns: ['scripts/fixtures/**'],
  overrides: [
    {
      files: ['eslint/rules/**'],
      rules: {
        'sort-keys': 'error',
      },
    },
  ],
};
