const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const uglify = require('uglify-js');

const root = path.resolve(__dirname, '..');
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'jdate-build-'));
const tsc = require.resolve('typescript/bin/tsc');
const check = process.argv.includes('--check');
const files = [
  ['date.extensions.js', 'dist/date.extensions.js'],
  ['date.extensions.min.js', 'dist/date.extensions.min.js'],
  ['date.extensions.d.ts', 'dist/date.extensions.d.ts'],
  ['core.js', 'core.js'],
  ['core.d.ts', 'core.d.ts'],
];

function writeCoreSource() {
  const source = fs.readFileSync(path.join(root, 'date.extensions.ts'), 'utf8');
  const begin = '    // BEGIN SHARED CALENDAR';
  const end = '    // END SHARED CALENDAR';
  const start = source.indexOf(begin);
  const stop = source.indexOf(end);
  if (start < 0 || stop < start) throw new Error('Missing shared calendar source in date.extensions.ts');

  const calendar = source.slice(start + begin.length, stop).trimEnd()
    .replace(/^ {4}/gm, '');
  const entry = path.join(output, 'core.ts');
  fs.writeFileSync(entry, calendar.trimStart() + '\n\n'
    + 'export type { CivilDate, Calendar };\n'
    + 'export { toGregorian, toJalali, isJalaliLeapYear, isGregorianLeapYear, parseDate };\n');
  return entry;
}

try {
  const options = { cwd: root, stdio: 'inherit' };
  execFileSync(process.execPath, [tsc, '-p', 'tsconfig.json', '--outDir', output], options);
  execFileSync(process.execPath, [
    tsc, '--strict', '--target', 'es5', '--lib', 'esnext', '--module', 'commonjs',
    '--declaration', '--outDir', output, writeCoreSource(),
  ], options);

  const legacy = fs.readFileSync(path.join(output, 'date.extensions.js'), 'utf8');
  const result = uglify.minify({ 'date.extensions.js': legacy }, { output: {} });
  if (result.error) throw result.error;
  fs.writeFileSync(path.join(output, 'date.extensions.min.js'), result.code);

  for (const [source, destination] of files) {
    const built = path.join(output, source);
    const target = path.join(root, destination);
    if (!check) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(built, target);
    } else if (!fs.existsSync(target) || !fs.readFileSync(target).equals(fs.readFileSync(built))) {
      console.error(`${destination} differs from a clean build. Run npm run build.`);
      process.exitCode = 1;
    }
  }
} finally {
  fs.rmSync(output, { recursive: true, force: true });
}
