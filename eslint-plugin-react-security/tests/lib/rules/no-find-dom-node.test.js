const test = require('node:test');
const { RuleTester } = require('eslint');
const rule = require('../../../rules/no-find-dom-node');

const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
});

test('no-find-dom-node', () => {
  ruleTester.run('no-find-dom-node', rule, {
    valid: [
      'const node = render();',
      'const node = ReactDOM.render();',
      'const node = dom.findNode();',
      'const value = obj.findDOMNode;',
    ],
    invalid: [
      {
        code: 'const node = findDOMNode(component);',
        errors: [{ messageId: 'noFindDomNode' }],
      },
      {
        code: 'const node = ReactDOM.findDOMNode(component);',
        errors: [{ messageId: 'noFindDomNode' }],
      },
      {
        code: "const node = ReactDOM['findDOMNode'](component);",
        errors: [{ messageId: 'noFindDomNode' }],
      },
    ],
  });
});
