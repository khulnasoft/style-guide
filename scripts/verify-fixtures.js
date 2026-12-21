// @ts-check
const fs = require('node:fs');
const path = require('node:path');
const { ESLint } = require('eslint');
const prettier = require('prettier');

const rootDir = path.resolve(__dirname, '..');
const fixturesDir = path.join(__dirname, 'fixtures');
const eslintDir = path.join(fixturesDir, 'eslint');

const jsEslint = new ESLint({
  cwd: rootDir,
  useEslintrc: false,
  ignore: false,
  overrideConfig: require('../eslint/node'),
});

const tsEslint = new ESLint({
  cwd: rootDir,
  useEslintrc: false,
  ignore: false,
  overrideConfig: {
    ...require('../eslint/typescript'),
    parserOptions: {
      project: path.join(fixturesDir, 'tsconfig.json'),
      tsconfigRootDir: rootDir,
    },
  },
});

const reactEslint = new ESLint({
  cwd: rootDir,
  useEslintrc: false,
  ignore: false,
  overrideConfig: {
    ...require('../eslint/react'),
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
});

let failures = 0;

const record = (label, ok, detail = '') => {
  if (ok) {
    process.stdout.write(`PASS ${label}\n`);
  } else {
    failures += 1;
    process.stderr.write(`FAIL ${label}${detail ? `: ${detail}` : ''}\n`);
  }
};

const ruleIdsOf = (messages) => new Set(messages.map((m) => m.ruleId));

const missingRules = (messages, expected) =>
  expected.filter((ruleId) => !ruleIdsOf(messages).has(ruleId));

const expectRules = (messages, expected, label) => {
  const missing = missingRules(messages, expected);
  record(label, missing.length === 0, `missing ruleIds: ${missing.join(', ')}`);
};

const expectNoErrors = (messages, label) => {
  const errors = messages.filter((m) => m.severity === 2);
  record(
    label,
    errors.length === 0,
    errors.map((m) => `${m.ruleId}: ${m.message}`).join('; '),
  );
};

const byFile = (results) =>
  new Map(results.map((r) => [path.basename(r.filePath), r.messages]));

async function main() {
  // JavaScript fixtures are linted with the shipped `eslint/node` config.
  const jsFiles = [
    'unused-var.js',
    'missing-return.js',
    'import-boundary.js',
    'circular-a.js',
    'circular-b.js',
  ].map((file) => path.join(eslintDir, file));
  const jsMessages = byFile(await jsEslint.lintFiles(jsFiles));

  expectRules(
    jsMessages.get('unused-var.js') || [],
    ['no-unused-vars'],
    'unused variable is reported',
  );
  expectRules(
    jsMessages.get('missing-return.js') || [],
    ['getter-return'],
    'missing return is reported',
  );
  expectRules(
    jsMessages.get('import-boundary.js') || [],
    ['import/no-absolute-path'],
    'invalid import boundary is reported',
  );
  const circular = [
    ...(jsMessages.get('circular-a.js') || []),
    ...(jsMessages.get('circular-b.js') || []),
  ];
  expectRules(circular, ['import/no-cycle'], 'circular dependency is reported');

  // TypeScript fixtures are linted with the shipped `eslint/typescript`
  // config, with type information provided by scripts/fixtures/tsconfig.json.
  const tsFiles = [
    'unsafe-any.ts',
    'floating-promise.ts',
    'invalid-assertion.ts',
    'missing-invariant.ts',
    'valid.ts',
  ].map((file) => path.join(eslintDir, file));
  const tsMessages = byFile(await tsEslint.lintFiles(tsFiles));

  expectRules(
    tsMessages.get('unsafe-any.ts') || [],
    ['@typescript-eslint/no-explicit-any'],
    'explicit unsafe any is reported',
  );
  expectRules(
    tsMessages.get('floating-promise.ts') || [],
    ['@typescript-eslint/no-floating-promises'],
    'floating promise is reported',
  );
  expectRules(
    tsMessages.get('invalid-assertion.ts') || [],
    ['@typescript-eslint/no-unnecessary-type-assertion'],
    'invalid type assertion is reported',
  );
  expectRules(
    tsMessages.get('missing-invariant.ts') || [],
    ['@typescript-eslint/switch-exhaustiveness-check'],
    'missing invariant is reported',
  );
  expectNoErrors(
    tsMessages.get('valid.ts') || [],
    'valid TypeScript fixture passes',
  );

  // The shipped React config must surface the bundled security plugin rules.
  const [securityResult] = await reactEslint.lintFiles([
    path.join(eslintDir, 'security.jsx'),
  ]);
  expectRules(
    securityResult.messages,
    ['react-security/no-refs', 'react-security/no-javascript-urls'],
    'React security plugin rules are reported',
  );

  // Formatting violations must fail `prettier --check`.
  const violation = path.join(fixturesDir, 'formatting-violation.js');
  const violationSource = fs.readFileSync(violation, 'utf8');
  const prettierConfig = (await prettier.resolveConfig(violation)) || {};
  // The packagejson plugin only affects package.json files.
  delete prettierConfig.plugins;
  const isFormatted = await prettier.check(violationSource, {
    ...prettierConfig,
    filepath: violation,
  });
  record('formatting violation fails prettier --check', !isFormatted);

  const formattedSource = fs.readFileSync(
    path.join(rootDir, 'eslint', 'index.js'),
    'utf8',
  );
  const formattedConfig = (await prettier.resolveConfig(violation)) || {};
  delete formattedConfig.plugins;
  const controlIsFormatted = await prettier.check(formattedSource, {
    ...formattedConfig,
    filepath: path.join(rootDir, 'eslint', 'index.js'),
  });
  record('prettier --check control file passes', controlIsFormatted);

  // A failed assertion is an expected exception: asserting a ruleId that was
  // never reported must be detected as a missing expectation.
  const validMessages = tsMessages.get('valid.ts') || [];
  const unmetExpectation = missingRules(validMessages, [
    '@typescript-eslint/no-explicit-any',
  ]);
  record(
    'failed assertion is an expected exception',
    unmetExpectation.length > 0,
  );
}

main().then(
  () => {
    if (failures > 0) {
      process.stderr.write(`\n${failures} fixture check(s) failed.\n`);
      process.exit(1);
    }
    process.stdout.write('All fixture checks passed.\n');
  },
  (error) => {
    process.stderr.write(`${error.stack || error}\n`);
    process.exit(1);
  },
);
