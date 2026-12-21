/**
 * @file Rule to detect usage of the `ref` prop.
 */

const attributeName = (node) =>
  node.name.type === 'JSXIdentifier' ? node.name.name : undefined;

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow usage of the `ref` prop.',
      recommended: true,
    },
    messages: {
      noRefs:
        "Avoid using the `ref` prop. Direct DOM access bypasses React's safety mechanisms and can lead to security issues.",
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (attributeName(node) === 'ref') {
          context.report({ node, messageId: 'noRefs' });
        }
      },
    };
  },
};
