/**
 * @file Rule to detect usage of the `dangerouslySetInnerHTML` prop.
 */

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow usage of the `dangerouslySetInnerHTML` prop.',
      recommended: true,
    },
    messages: {
      noDangerouslySetInnerHTML:
        'Avoid `dangerouslySetInnerHTML`. Rendering raw HTML can lead to XSS vulnerabilities.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (
          node.name.type === 'JSXIdentifier' &&
          node.name.name === 'dangerouslySetInnerHTML'
        ) {
          context.report({ node, messageId: 'noDangerouslySetInnerHTML' });
        }
      },
    };
  },
};
