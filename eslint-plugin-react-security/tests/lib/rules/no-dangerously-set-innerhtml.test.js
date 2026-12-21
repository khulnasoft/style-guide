const test = require('node:test');
const { RuleTester } = require('eslint');
const rule = require('../../../rules/no-dangerously-set-innerhtml');

const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
});

test('no-dangerously-set-innerhtml', () => {
  ruleTester.run('no-dangerously-set-innerhtml', rule, {
    valid: [
      'const element = <div />;',
      'const element = <div className="x" />;',
      'const element = <div innerHTML={html} />;',
    ],
    invalid: [
      {
        code: 'const element = <div dangerouslySetInnerHTML={{ __html: html }} />;',
        errors: [{ messageId: 'noDangerouslySetInnerHTML' }],
      },
      {
        code: 'const element = <Component dangerouslySetInnerHTML={{ __html: html }} />;',
        errors: [{ messageId: 'noDangerouslySetInnerHTML' }],
      },
    ],
  });
});
