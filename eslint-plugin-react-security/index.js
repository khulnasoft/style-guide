module.exports = {
  meta: {
    name: 'eslint-plugin-react-security',
    version: '1.0.0',
  },
  rules: {
    'no-dangerously-set-innerhtml': require('./rules/no-dangerously-set-innerhtml'),
    'no-find-dom-node': require('./rules/no-find-dom-node'),
    'no-javascript-urls': require('./rules/no-javascript-urls'),
    'no-refs': require('./rules/no-refs'),
  },
  configs: {
    recommended: {
      plugins: ['react-security'],
      rules: {
        'react-security/no-dangerously-set-innerhtml': 'error',
        'react-security/no-find-dom-node': 'error',
        'react-security/no-javascript-urls': 'error',
        'react-security/no-refs': 'error',
      },
    },
  },
};
