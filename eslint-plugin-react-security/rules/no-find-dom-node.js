/**
 * @file Rule to detect usage of `ReactDOM.findDOMNode()`.
 */

const isFindDOMNodeCallee = (callee) => {
  if (callee.type === 'Identifier') {
    return callee.name === 'findDOMNode';
  }

  if (callee.type === 'MemberExpression') {
    const { property } = callee;

    if (!callee.computed && property.type === 'Identifier') {
      return property.name === 'findDOMNode';
    }

    if (
      callee.computed &&
      property.type === 'Literal' &&
      property.value === 'findDOMNode'
    ) {
      return true;
    }
  }

  return false;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow usage of `ReactDOM.findDOMNode()`.',
      recommended: true,
    },
    messages: {
      noFindDomNode:
        "Avoid `findDOMNode`. It is deprecated and bypasses React's component model, which can lead to security issues.",
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        if (isFindDOMNodeCallee(node.callee)) {
          context.report({ node, messageId: 'noFindDomNode' });
        }
      },
    };
  },
};
