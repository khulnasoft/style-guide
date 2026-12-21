const test = require('node:test');
const { RuleTester } = require('eslint');
const rule = require('../../../rules/no-javascript-urls');

const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
});

test('no-javascript-urls', () => {
  ruleTester.run('no-javascript-urls', rule, {
    valid: [
      'const element = <a href="/relative/path">link</a>;',
      'const element = <a href="#fragment">link</a>;',
      'const element = <a href="https://example.com">link</a>;',
      'const element = <a href={dynamicUrl}>link</a>;',
      'const element = <Link href="javascript:alert(1)">link</Link>;',
      'const element = <a href="javaScript-is-fine.example.com">link</a>;',
      // eslint-disable-next-line no-template-curly-in-string -- fixture intentionally contains a template literal
      'const element = <a href={`https://example.com/${id}`}>link</a>;',
      'const element = <div href="javascript:alert(1)">x</div>;',
    ],
    invalid: [
      {
        code: 'const element = <a href="javascript:alert(1)">link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
      {
        code: 'const element = <a href="JAVASCRIPT:alert(1)">link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
      {
        code: 'const element = <a href="  javascript:alert(1)">link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
      {
        code: 'const element = <a href={"javascript:alert(1)"}>link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
      {
        code: 'const element = <a href={`javascript:alert(1)`}>link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
      {
        code: 'const element = <a href="&#106;avascript:alert(1)">link</a>;',
        errors: [{ messageId: 'noJavaScriptUrls' }],
      },
    ],
  });
});
