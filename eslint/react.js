module.exports = {
  extends: [
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:import/react',
    'plugin:react-security/recommended',
    'prettier',
    require.resolve('./rules/react'),
    require.resolve('./rules/jsx-a11y'),
  ],
  settings: {
    react: {
      version: 'detect',
    },
  },
};
