// @ts-check
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const pkg = require(path.join(rootDir, 'package.json'));

let failures = 0;
let warnings = 0;

const fail = (message) => {
  failures += 1;
  process.stderr.write(`FAIL ${message}\n`);
};

const warn = (message) => {
  warnings += 1;
  process.stderr.write(`WARN ${message}\n`);
};

// Every entry in "exports" must resolve to a file that exists. Wildcard
// targets (e.g. "./eslint/*.js") are checked by confirming the static
// directory exists and contains at least one matching file.
for (const [key, target] of Object.entries(pkg.exports)) {
  if (!target.includes('*')) {
    if (!fs.existsSync(path.join(rootDir, target))) {
      fail(`exports["${key}"] -> "${target}" does not exist`);
    }
    continue;
  }

  const star = target.indexOf('*');
  const before = target.slice(0, star);
  const after = target.slice(star + 1);
  const dir = before.endsWith('/') ? before : `${path.posix.dirname(before)}/`;
  const base = before.endsWith('/') ? '' : path.posix.basename(before);
  const dirPath = path.join(rootDir, dir);
  const matches = fs.existsSync(dirPath)
    ? fs
        .readdirSync(dirPath)
        .filter(
          (file) =>
            file.startsWith(base) &&
            file.endsWith(after) &&
            fs.statSync(path.join(dirPath, file)).isFile(),
        )
    : [];
  if (matches.length === 0) {
    fail(`exports["${key}"] -> "${target}" matches no files`);
  }
}

// The package entry point must load and re-export each config group.
try {
  const styleGuide = require(rootDir);
  for (const key of ['eslint', 'prettier', 'typescript']) {
    if (!styleGuide[key]) {
      fail(`index.js does not export "${key}"`);
    }
  }
  if (typeof styleGuide.eslint.node !== 'object') {
    fail('eslint config map does not expose "node"');
  }
} catch (error) {
  fail(`require('${pkg.name}') threw: ${error.message}`);
}

// Every top-level ESLint config must be loadable. Configs with optional peer
// dependencies exit with a helpful message when the peer is missing; treat
// that as a skip rather than a failure.
const eslintDir = path.join(rootDir, 'eslint');
for (const file of fs.readdirSync(eslintDir)) {
  if (!file.endsWith('.js') || file.startsWith('_')) {
    continue;
  }
  const configPath = path.join(eslintDir, file);
  try {
    execFileSync(
      process.execPath,
      ['-e', `require(${JSON.stringify(configPath)})`],
      {
        stdio: 'pipe',
      },
    );
  } catch (error) {
    const stderr = String(error.stderr || '');
    if (stderr.includes('optional peer dependency')) {
      warn(`${file} skipped: ${stderr.split('\n')[0]}`);
    } else {
      fail(
        `eslint/${file} failed to load: ${stderr.split('\n')[0] || error.message}`,
      );
    }
  }
}

// Every TypeScript config must be valid JSON.
const typescriptDir = path.join(rootDir, 'typescript');
for (const file of fs.readdirSync(typescriptDir)) {
  if (!file.endsWith('.json')) {
    continue;
  }
  try {
    JSON.parse(fs.readFileSync(path.join(typescriptDir, file), 'utf8'));
  } catch (error) {
    fail(`typescript/${file} is not valid JSON: ${error.message}`);
  }
}

if (failures > 0) {
  process.stderr.write(`\n${failures} check(s) failed, ${warnings} skipped.`);
  process.exit(1);
}

process.stdout.write(`All package checks passed (${warnings} skipped).\n`);
