const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

process.env.TZ = 'UTC';
const root = path.resolve(__dirname, '..');
const surfaces = [
  [Date, ['jalaliToGregorian', 'gregorianToJalali', 'parseJalali', 'isLeapYear', 'isJalaliLeapYear', 'realWeekNumber']],
  [Date.prototype, [
    'setJalali', 'jalaliSync', 'getJalaliFullYear', 'getJalaliMonth', 'getJalaliDate',
    'getJalaliDay', 'getJalaliShortYear', 'getTimezone', 'isJalaliLeapYear', 'isLeapYear',
    'realWeekNumber', 'echoFa', 'echo',
  ]],
  [String, ['trnumToFa', 'trnumToEn']],
  [String.prototype, ['cut', 'trnumToFa', 'trnumToEn']],
  [Number, ['ziroPad', 'toEnglishWords', 'toPersianWords']],
  [Number.prototype, ['ziroPad']],
  [Array, ['chunk']],
];
const previous = surfaces.map(([object]) => Object.getOwnPropertyNames(object));
const nativeMethods = ['getTime', 'getHours', 'getTimezoneOffset', 'setTime', 'setFullYear'];
const nativeImplementations = nativeMethods.map(name => Date.prototype[name]);
const entry = require('..');

test('root registration preserves its exported shape and all 29 extensions', () => {
  assert.deepEqual(entry, {});
  assert.deepEqual(nativeMethods.map(name => Date.prototype[name]), nativeImplementations);
  for (const [index, [object, additions]] of surfaces.entries()) {
    assert.deepEqual(
      Object.getOwnPropertyNames(object).filter(name => !previous[index].includes(name)),
      additions,
    );
    for (const name of additions) {
      assert.deepEqual(Object.getOwnPropertyDescriptor(object, name), {
        value: object[name], configurable: true, enumerable: true, writable: true,
      });
      assert.equal(typeof object[name], 'function');
    }
  }
});

test('conversion, leap flags, weekday numbering, and instance getters', () => {
  assert.deepEqual(Date.gregorianToJalali(2024, 2, 20), { year: 1403, month: 0, date: 1 });
  assert.deepEqual(Date.jalaliToGregorian('۱۴۰۳', '٠', '۱'), { year: 2024, month: 2, date: 20 });
  assert.deepEqual([1900, 2000, 2023, 2024].map(Date.isLeapYear), [0, 1, 0, 1]);
  assert.deepEqual([1399, 1400, 1403, 1404, '1403', '۱۴۰۳'].map(Date.isJalaliLeapYear),
    [1, 0, 1, 0, 1, 0]);
  const days = [0, 1, 2, 3, 4, 5, 6];
  const indices = [1, 2, 3, 4, 5, 6, 0];
  assert.deepEqual(days.map(day => Date.realWeekNumber(String(day))), indices);
  assert.deepEqual(days.map(day => new Date(2024, 2, 17 + day).realWeekNumber()), indices);
  assert.deepEqual(days.map(day => new Date(2024, 2, 17 + day).getJalaliDay()), indices);
  const date = new Date(2024, 2, 20);
  assert.deepEqual([
    date.getJalaliFullYear(), date.getJalaliMonth(), date.getJalaliDate(), date.getJalaliShortYear(),
    date.getTimezone(), date.isLeapYear(1900), date.isJalaliLeapYear(),
  ], [1403, 0, 1, 403, '+0000', 1, 1]);
  assert.deepEqual([1300, 1399, 1400, 999].map(year =>
    new Date(2024, 0, 1).setJalali(year, 0, 1).getJalaliShortYear()), [0, 99, 400, 99]);
});

test('historical conversions keep adjacent dates distinct across both calendar boundaries', () => {
  // Both legacy conversion methods use zero-based months.
  const pairs = [
    [[625, 11, 31], [4, 9, 10]],
    [[626, 0, 1], [4, 9, 11]],
    [[626, 0, 2], [4, 9, 12]],
    [[1501, 2, 1], [879, 11, 10]],
    [[1600, 1, 29], [978, 11, 10]],
    [[1600, 2, 1], [978, 11, 11]],
    [[1601, 2, 20], [979, 11, 30]],
    [[1601, 2, 21], [980, 0, 1]],
  ];
  const civil = ([year, month, date]) => ({ year, month, date });
  for (const [gregorian, jalali] of pairs) {
    assert.deepEqual(Date.gregorianToJalali(...gregorian), civil(jalali));
    assert.deepEqual(Date.jalaliToGregorian(...jalali), civil(gregorian));
  }
  assert.equal(Date.isJalaliLeapYear(979), 1);
});

test('historical Jalali year spans agree with their leap flags', () => {
  const newYear = year => {
    const gregorian = Date.jalaliToGregorian(year, 0, 1);
    return Date.UTC(gregorian.year, gregorian.month, gregorian.date);
  };
  for (let year = 1; year <= 979; year++) {
    const days = (newYear(year + 1) - newYear(year)) / 86_400_000;
    assert.equal(days, 365 + Date.isJalaliLeapYear(year), String(year));
  }
});

test('setJalali arity, receiver identity, and lazy or stale jalali properties', () => {
  const initial = new Date('2024-03-20T11:22:33.444Z');
  assert.equal(Object.hasOwn(initial, 'jalali'), false);
  assert.ok(Number.isNaN(initial.setJalali()));
  assert.equal(initial.toISOString(), '2024-03-20T11:22:33.444Z');
  assert.equal(Object.hasOwn(initial, 'jalali'), false);
  const cases = [
    [[1403], '2024-03-20T00:00:00.000Z'],
    [[1403, 1], '2024-04-20T00:00:00.000Z'],
    [[1403, 1, 13], '2024-05-02T11:22:33.444Z'],
    [[1403, 1, 13, undefined], '2024-05-02T00:00:00.000Z'],
    [[1403, 1, 13, 5, 6], '2024-05-02T05:06:00.000Z'],
    [[1403, 1, 13, 5, 6, 7], '2024-05-02T05:06:07.000Z'],
  ];
  for (const [args, expected] of cases) {
    const date = new Date(initial);
    assert.equal(date.setJalali(...args), date);
    assert.equal(date.toISOString(), expected);
  }
  const date = new Date(initial);
  assert.equal(date.setJalali(1404, 11, 30), date);
  assert.deepEqual(date.jalali, { year: 1404, month: 11, date: 30 });
  assert.ok(Object.keys(date).includes('jalali'));
  assert.equal(date.jalaliSync(), undefined);
  assert.deepEqual(date.jalali, { year: 1405, month: 0, date: 1 });
  date.setDate(date.getDate() + 1);
  assert.equal(date.jalali.date, 1);
  assert.equal(date.getJalaliDate(), 2);
  assert.equal(date.jalali.date, 2);
});

test('both formatters retain all 29 token outputs and exact default punctuation', () => {
  const date = new Date(2019, 4, 3, 10, 33, 30, 7);
  const cases = {
    a: ['AM', 'ق.ظ'], b: ['1', '0'], d: ['03', '13'], f: ['Summer', 'بهار'],
    g: ['10', '10'], h: ['10', '10'], i: ['33', '33'], j: ['3', '13'], l: ['Saturday', 'جمعه'],
    m: ['05', '02'], n: ['5', '2'], s: ['30', '30'], t: ['31', '31'], u: ['7', '7'],
    v: ['Nineteen ', 'نود و هشت'], w: ['6', '6'], y: ['19', '98'],
    A: ['Before Noon', 'قبل از ظهر'], D: ['Sat', 'جم\u200d'], F: ['May', 'اردیبهشت'],
    G: ['10', '10'], H: ['10', '10'], J: ['Three ', 'سیزده'], L: ['0', '0'], M: ['May', 'ار'],
    O: ['+0000', '+0000'], V: ['Two thousand and nineteen ', 'یک هزار و سیصد و نود و هشت'],
    W: ['5', '6'], Y: ['2019', '1398'],
  };
  for (const [token, expected] of Object.entries(cases)) {
    assert.deepEqual([date.echo(token), date.echoFa(token)], expected, token);
  }
  for (const format of [undefined, '', 'l, F j, Y - H:i:s']) {
    assert.equal(date.echo(format), 'Saturday May 3 2019 - 10:33:30');
  }
  for (const format of [undefined, '', 'l، j F Y - H:i:s']) {
    assert.equal(date.echoFa(format), 'جمعه، 13 اردیبهشت 1398 - 10:33:30');
  }
  assert.equal(date.echo('Y, {m}، [d]'), '2019 05، [03]');
  assert.equal(new Date(2024, 2, 20, 0, 0, 0, 7).echoFa('g|h|G|H|u'), '0|00|0|00|7');
  assert.throws(() => new Date(NaN).echo('Y'), TypeError);
  assert.throws(() => new Date(NaN).echoFa('Y'), TypeError);
  assert.throws(() => date.echo(123), TypeError);
});

test('number, digit, substring, and array helper behavior', () => {
  assert.equal('before gMt+0330 end'.cut('GMT', ' '), '+0330');
  assert.equal('Example [ABC] Tail'.cut('[', ']', true), '[ABC]');
  assert.equal('[abc'.cut('[', ']'), 'ab');
  assert.equal(String.trnumToFa(120.5), '۱۲۰.۵');
  assert.equal('A12-٣'.trnumToFa(), 'A۱۲-٣');
  assert.equal(String.trnumToEn('A۱۲-٣'), 'A12-3');
  assert.equal('۴۵-٦'.trnumToEn(), '45-6');
  assert.equal(Number.ziroPad(-3), '0-3');
  assert.equal((9).ziroPad(), '09');
  assert.equal(Number.toEnglishWords(0), '');
  assert.equal(Number.toEnglishWords('12x'), 'Twelve ');
  assert.equal(Number.toEnglishWords(10000000), 'One crore ');
  assert.equal(Number.toPersianWords(1000), 'یک هزا');
  assert.equal(Number.toPersianWords(1001), 'یک هزار و یک');
  assert.equal(Number.toPersianWords(1, true), 'اول');
  assert.deepEqual(Array.chunk([1, 2, 3], 2), [[1, 2], [3]]);
  assert.deepEqual(Array.chunk('abc', 2), ['ab', 'c']);
});

test('zero-sized chunks retain the published behavior under a bounded VM timeout', () => {
  const source = fs.readFileSync(require.resolve('..'), 'utf8');
  const scope = vm.createContext({});
  vm.runInContext(source, scope);
  assert.throws(
    () => vm.runInContext('Array.chunk({ length: 1, slice: () => 0 }, 0)', scope, { timeout: 25 }),
    { code: 'ERR_SCRIPT_EXECUTION_TIMEOUT' },
  );
});

const localParserCases = [
  '1399/02', '1399/02/13', '1399/02/13 03:14:30', '2019/05/03 01:02:03',
  '1993/05/03 03:01:03', '۱۴۰۳/۰۱/۰۱', '١٤٠٣/٠١/٠١', '1404/12/30',
  '1402-12-20T02:30:00Z',
];
const localParserResults = {
  UTC: [1587340800000, 1588377600000, 1588389270000, 1556845323000, 736398063000,
    1710892800000, 1710892800000, 1774051200000, 1710037800000],
  'Asia/Tehran': [1587324600000, 1588361400000, 1588373070000, 1556829123000, 736381863000,
    1710880200000, 1710880200000, 1774038600000, 1710037800000],
  'America/New_York': [1587355200000, 1588392000000, 1588403670000, 1556859723000, 736412463000,
    1710907200000, 1710907200000, 1774065600000, 1710041400000],
  'Asia/Kathmandu': [1587320100000, 1588356900000, 1588368570000, 1556824623000, 736377363000,
    1710872100000, 1710872100000, 1774030500000, 1710037800000],
};
const parserCases = [
  ...localParserCases, '1399', '1372-2-13', '1970-01-01', '1969-12-31',
  '1403-01-01T00:00:00+03:30', '1403-01-01T00:00:00-03:30', '1403-01-01T00:00:00.007Z',
  '1403/06/15T12:00:00Z', 'bad',
];
for (const [zone, local] of Object.entries(localParserResults)) {
  test(`legacy timestamp fixtures in ${zone}`, () => {
    const result = execFileSync(process.execPath, ['-e', `
      require('.');
      const inputs = ${JSON.stringify(parserCases)};
      console.log(JSON.stringify(inputs.map(input => Date.parseJalali(input))));
    `], { cwd: root, env: { ...process.env, TZ: zone }, encoding: 'utf8' });
    assert.deepEqual(JSON.parse(result), [
      ...local, 1584662400000, 736387200000, 19603728000000, 19603728000000,
      1710905400000, 1710880200000, 1710892800007, null, null,
    ]);
  });
}
