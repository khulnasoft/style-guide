// @ts-check
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const rootDir = path.resolve(__dirname, '..');
const typescriptDir = path.join(rootDir, 'typescript');
const fixture = path.join(__dirname, 'fixtures', 'typecheck.ts');

const formatHost = {
  getCanonicalFileName: (fileName) => fileName,
  getCurrentDirectory: () => rootDir,
  getNewLine: () => '\n',
};

const configFiles = fs
  .readdirSync(typescriptDir)
  .filter((file) => file.endsWith('.json'))
  .sort();

let failed = false;

for (const file of configFiles) {
  const configPath = path.join(typescriptDir, file);
  const { config, error } = ts.readConfigFile(configPath, ts.sys.readFile);

  if (error) {
    failed = true;
    process.stderr.write(`FAIL ${file}\n`);
    process.stderr.write(`${ts.formatDiagnostics([error], formatHost)}\n`);
    continue;
  }

  const parsed = ts.parseJsonConfigFileContent(
    config,
    ts.sys,
    typescriptDir,
    undefined,
    configPath,
  );

  // These configs are designed to be extended, so they intentionally have no
  // inputs of their own. TS18003 ("no inputs found") is expected; every other
  // config error (e.g. an unresolvable "extends") is a real failure.
  const configErrors = parsed.errors.filter(
    (diagnostic) => diagnostic.code !== 18003,
  );

  const program = ts.createProgram({
    rootNames: [fixture, ...parsed.fileNames],
    options: { ...parsed.options, noEmit: true },
    projectReferences: parsed.projectReferences,
  });

  const diagnostics = [...configErrors, ...ts.getPreEmitDiagnostics(program)];

  if (diagnostics.length > 0) {
    failed = true;
    process.stderr.write(`FAIL ${file}\n`);
    process.stderr.write(`${ts.formatDiagnostics(diagnostics, formatHost)}\n`);
  } else {
    process.stdout.write(`PASS ${file}\n`);
  }
}

// Negative fixtures: each file must fail compilation under the base config.
const failureDir = path.join(__dirname, 'fixtures', 'typecheck-failures');
if (fs.existsSync(failureDir)) {
  const baseConfigPath = path.join(typescriptDir, 'tsconfig.base.json');
  const { config: baseConfig } = ts.readConfigFile(
    baseConfigPath,
    ts.sys.readFile,
  );
  const baseParsed = ts.parseJsonConfigFileContent(
    baseConfig,
    ts.sys,
    typescriptDir,
    undefined,
    baseConfigPath,
  );
  const baseOptions = { ...baseParsed.options, noEmit: true };

  for (const file of fs
    .readdirSync(failureDir)
    .filter((name) => name.endsWith('.ts'))
    .sort()) {
    const filePath = path.join(failureDir, file);
    const program = ts.createProgram({
      rootNames: [filePath],
      options: baseOptions,
    });
    const diagnostics = ts.getPreEmitDiagnostics(program);

    if (diagnostics.length === 0) {
      failed = true;
      process.stderr.write(`FAIL ${file} (expected a compile error)\n`);
    } else {
      process.stdout.write(`PASS ${file} (rejected as expected)\n`);
    }
  }
}

if (failed) {
  process.exit(1);
}
