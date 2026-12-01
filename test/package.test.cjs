const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const tsc = require.resolve('typescript/bin/tsc');
const entries = [
  'date.extensions.ts', 'dist/date.extensions.js', 'dist/date.extensions.min.js',
  'dist/date.extensions.d.ts', 'core.js', 'core.d.ts',
];

test('npm tarball preserves the legacy entry points and adds an isolated core entry', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jdate-package-'));
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([name]) => !name.toLowerCase().startsWith('npm_config_')));
  const run = (binary, args, cwd = tmp) =>
    execFileSync(binary, args, { cwd, encoding: 'utf8', env: { ...env, TZ: 'UTC' } });
  const runNpm = (args, cwd = tmp) =>
    process.env.npm_execpath
      ? run(process.execPath, [process.env.npm_execpath, ...args], cwd)
      : run('npm', args, cwd);
  const write = (filename, contents) => {
    const expanded = path.join(tmp, filename);
    fs.writeFileSync(expanded, contents);
    return expanded;
  };
  try {
    env.npm_config_userconfig = write('user.npmrc', '');
    env.npm_config_globalconfig = write('global.npmrc', '');
    const [packed] = JSON.parse(runNpm(['pack', '--json', '--ignore-scripts', '--pack-destination', tmp], root));
    const files = packed.files.map(file => file.path);
    for (const name of [
      ...entries, 'LICENSE', 'CODE_OF_CONDUCT.md', 'README.md',
      'examples/JDate.html', 'examples/example.ts', 'examples/logo.png',
      'examples/coverage.js', 'examples/jdate-core.js', 'examples/playground.css', 'examples/playground.js',
      'gulpfile.js', 'tsconfig.json', 'package.json',
    ]) {
      assert.ok(files.includes(name), `missing ${name}`);
    }
    assert.ok(!files.includes('core.ts'), 'consumers should resolve the emitted declarations');
    assert.ok(!files.some(name => name.startsWith('test/') || name.startsWith('scripts/')));
    write('package.json', '{"name":"jdate-check","private":true}');
    runNpm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
      '--no-package-lock', '--no-save', path.join(tmp, packed.filename)]);

    const installed = path.join(tmp, 'node_modules', 'jdate.js');
    for (const file of entries) {
      assert.deepEqual(fs.readFileSync(path.join(installed, file)), fs.readFileSync(path.join(root, file)), file);
    }
    const metadata = JSON.parse(fs.readFileSync(path.join(installed, 'package.json')));
    assert.equal(metadata.main, 'dist/date.extensions.js');
    assert.equal(metadata.types, 'dist/date.extensions.d.ts');
    for (const key of ['exports', 'type', 'engines', 'sideEffects', 'dependencies']) {
      assert.equal(metadata[key], undefined, key);
    }

    run(process.execPath, [write('consumer.cjs', `
      const assert = require('node:assert/strict');
      const core = require('jdate.js/core.js');
      assert.equal(Date.prototype.echoFa, undefined);
      assert.equal(core.parseDate('1403-01-01', 'jalali'), 1710892800000);
      assert.deepEqual(require('jdate.js'), {});
      assert.equal(new Date(2024, 2, 20).echoFa('Y/m/d'), '1403/01/01');
      assert.deepEqual(Date.gregorianToJalali(1600, 2, 1), { year: 978, month: 11, date: 11 });
      assert.ok(require.resolve('jdate.js/dist/date.extensions').endsWith('date.extensions.js'));
      assert.ok(require.resolve('jdate.js/dist/date.extensions.min.js').endsWith('date.extensions.min.js'));
      assert.ok(require('jdate.js/package.json').name === 'jdate.js');
    `)]);
    run(process.execPath, [write('consumer.mjs', `
      import assert from 'node:assert/strict';
      import { toGregorian } from 'jdate.js/core.js';
      assert.equal(Date.prototype.echoFa, undefined);
      assert.deepEqual(toGregorian({ year: 1403, month: 1, day: 1 }), { year: 2024, month: 3, day: 20 });
      await import('jdate.js');
      assert.equal(new Date(2024, 2, 20).echoFa('Y/m/d'), '1403/01/01');
      await import('jdate.js/dist/date.extensions.js');
    `)]);
    const typeOptions = [tsc, '--noEmit', '--strict', '--target', 'es2020'];
    run(process.execPath, [...typeOptions, '--module', 'commonjs', '--moduleResolution', 'node',
      write('legacy.ts', `
        import 'jdate.js';
        const month: number = new Date().getJalaliMonth();
        const setter: Date | number = new Date().setJalali(1403, month, 1);
        const emptySetter: Date | number = new Date().setJalali();
        const leap: number = new Date().isLeapYear();
        const leapWithArgument: number = new Date().isLeapYear(2024);
        const converted: { year: number; month: number; date: number } =
          Date.jalaliToGregorian('۱۴۰۳', '۰', '۱');
        const ordinal: string = Number.toPersianWords(1, true);
        const text: string = String.trnumToFa(1399);
        const leakedHelper: (format: string) => string = jdEncodeVars;
        const leakedMonths: { long: string; short: string }[] = jalaliMonths;
      `)]);
    const typedCore = write('strict.mts', `
      import { toGregorian, parseDate, type CivilDate } from 'jdate.js/core.js';
      const result: CivilDate = toGregorian({ year: 1403, month: 1, day: 1 });
      const millis: number = parseDate('1403-01-01', 'jalali');
      // @ts-expect-error core must not declare global extensions
      new Date().echoFa();
    `);
    run(process.execPath, [...typeOptions, '--module', 'commonjs', '--moduleResolution', 'node', typedCore]);
    run(process.execPath, [...typeOptions, '--module', 'nodenext', '--moduleResolution', 'nodenext', typedCore]);
    run(process.execPath, [...typeOptions, '--module', 'esnext', '--moduleResolution', 'bundler', typedCore]);

    const legacyBundle = buildSync({
      entryPoints: [write('browser-legacy.js', `
        import 'jdate.js';
        globalThis.result = new Date(2024, 2, 20).echoFa('Y/m/d');
      `)],
      bundle: true, minify: true, treeShaking: true, platform: 'browser', write: false,
    }).outputFiles[0].text;
    const coreBundle = buildSync({
      entryPoints: [write('browser-core.js', `
        import { parseDate } from 'jdate.js/core.js';
        globalThis.result = [parseDate('1403-01-01', 'jalali'), typeof Date.prototype.echoFa];
      `)],
      bundle: true, minify: true, treeShaking: true, platform: 'browser', write: false,
    }).outputFiles[0].text;
    const runInScript = (code, expression) => vm.runInNewContext(`${code}\n;${expression}`);
    assert.equal(runInScript(legacyBundle, 'globalThis.result'), '1403/01/01');
    assert.equal(runInScript(coreBundle, 'JSON.stringify(globalThis.result)'), '[1710892800000,"undefined"]');
    for (const file of ['date.extensions.js', 'date.extensions.min.js']) {
      const script = fs.readFileSync(path.join(installed, 'dist', file), 'utf8');
      assert.equal(runInScript(script, 'new Date(2024, 2, 20).echoFa("Y/m/d")'), '1403/01/01');
      assert.equal(runInScript(script, 'Date.jalaliToGregorian(979, 11, 30).date'), 20);
      assert.equal(runInScript(script, 'typeof jdEncodeVars + "|" + typeof jalaliMonths'), 'function|object');
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
