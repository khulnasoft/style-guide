const test = require('node:test');
const { RuleTester } = require('eslint');
const rule = require('../../../rules/no-refs');

const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
});

test('no-refs', () => {
  ruleTester.run('no-refs', rule, {
    valid: [
      'const element = <div />;',
      'const element = <div className="x" />;',
      'const element = <Component prop="x" />;',
      'const element = <svg><path /></svg>;',
    ],
    invalid: [
      {
        code: 'const element = <div ref={innerRef} />;',
        errors: [{ messageId: 'noRefs' }],
      },
      {
        code: 'const element = <Component ref="string-ref" />;',
        errors: [{ messageId: 'noRefs' }],
      },
      {
        code: 'const element = <div><span ref={callbackRef} /></div>;',
        errors: [{ messageId: 'noRefs' }],
      },
    ],
  });
});
