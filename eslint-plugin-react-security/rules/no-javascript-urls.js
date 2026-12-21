/**
 * @file Rule to detect `javascript:` URLs in JSX anchor href attributes.
 */

const NUMERIC_ENTITY = /&#(?<ref>x?[0-9a-f]+);/gi;

const decodeNumericEntities = (value) =>
  value.replace(NUMERIC_ENTITY, (match, ref) => {
    const codePoint =
      ref[0].toLowerCase() === 'x'
        ? Number.parseInt(ref.slice(1), 16)
        : Number.parseInt(ref, 10);
    return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
  });

const isJavaScriptURL = (value) => {
  // Browsers strip ASCII whitespace and control characters, and decode HTML
  // entities, before parsing the URL scheme.
  const normalized = decodeNumericEntities(value)
    .replace(/[-\u0020]/g, '')
    .toLowerCase();
  // eslint-disable-next-line no-script-url -- protocol prefix being detected, not navigated to
  return normalized.startsWith('javascript:'); // lgtm[js/incomplete-url-scheme-check] -- this rule intentionally targets only the javascript: scheme
};

const getStaticStringValue = (attribute) => {
  const { value } = attribute;

  if (!value) {
    return null;
  }

  if (value.type === 'Literal' && typeof value.value === 'string') {
    return value.value;
  }

  if (value.type === 'JSXExpressionContainer') {
    const { expression } = value;

    if (expression.type === 'Literal' && typeof expression.value === 'string') {
      return expression.value;
    }

    if (
      expression.type === 'TemplateLiteral' &&
      expression.expressions.length === 0
    ) {
      return expression.quasis[0].value.cooked;
    }
  }

  return null;
};

const isAnchorElement = (element) =>
  element.name.type === 'JSXIdentifier' && element.name.name === 'a';

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow `javascript:` URLs in JSX anchor `href` attributes.',
      recommended: true,
    },
    messages: {
      noJavaScriptUrls:
        'Avoid `javascript:` URLs. They execute arbitrary script and can lead to XSS vulnerabilities.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (
          node.name.type !== 'JSXIdentifier' ||
          node.name.name !== 'href' ||
          !isAnchorElement(node.parent)
        ) {
          return;
        }

        const value = getStaticStringValue(node);

        if (value !== null && isJavaScriptURL(value)) {
          context.report({ node, messageId: 'noJavaScriptUrls' });
        }
      },
    };
  },
};
