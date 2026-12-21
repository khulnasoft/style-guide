/**
 * Programmatic access to every ESLint config in this package.
 *
 * Each property lazily loads the corresponding config so that optional peer
 * dependencies are only required when a config is actually used.
 */
const configs = {
  browser: './browser',
  jest: './jest',
  'jest-react': './jest-react',
  next: './next',
  node: './node',
  'playwright-test': './playwright-test',
  react: './react',
  typescript: './typescript',
  vitest: './vitest',
};

const index = {};

for (const [name, file] of Object.entries(configs)) {
  Object.defineProperty(index, name, {
    enumerable: true,
    get: () => require(file),
  });
}

module.exports = index;
