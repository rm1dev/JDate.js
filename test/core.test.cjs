const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const builtIns = [Date, Date.prototype, String, String.prototype, Number, Number.prototype, Array];
const descriptors = builtIns.map(value => Object.getOwnPropertyDescriptors(value));
const {
  toGregorian, toJalali, isJalaliLeapYear, isGregorianLeapYear, parseDate,
} = require('../core.js');

test('importing core leaves legacy globals and built-ins alone', () => {
  for (const [index, value] of builtIns.entries()) {
    assert.deepEqual(Object.getOwnPropertyDescriptors(value), descriptors[index]);
  }
  assert.equal(typeof globalThis.jdEncodeVars, 'undefined');
  assert.equal(typeof globalThis.jalaliMonths, 'undefined');
});

test('converts official Nowruz and Esfand boundaries in both directions', () => {
  // Official calendars issued by the University of Tehran Calendar Center.
  // https://assets.arischap.com/Assets/new-version/content/calendar-year-1403.pdf
  // https://iec-md.org/pdf/taghvim_1404.pdf
  // https://iranippon.jp/calendar/?lang=en
  const date = ([year, month, day]) => ({ year, month, day });
  const pairs = [
    [[1403, 1, 1], [2024, 3, 20]],
    [[1403, 12, 30], [2025, 3, 20]],
    [[1404, 1, 1], [2025, 3, 21]],
    [[1404, 12, 29], [2026, 3, 20]],
    [[1405, 1, 1], [2026, 3, 21]],
  ];
  for (const [jalali, gregorian] of pairs) {
    assert.deepEqual(toGregorian(date(jalali)), date(gregorian));
    assert.deepEqual(toJalali(date(gregorian)), date(jalali));
  }
  assert.equal(isJalaliLeapYear(1403), true);
  assert.equal(isJalaliLeapYear(1404), false);
  assert.equal(isGregorianLeapYear(1900), false);
  assert.equal(isGregorianLeapYear(2000), true);
  assert.equal(isGregorianLeapYear(2100), false);
});

test('round-trips every civil day in the supported Jalali range', () => {
  for (let year = 1300; year <= 1478; year++) {
    for (let month = 1; month <= 12; month++) {
      const length = month <= 6 ? 31 : month < 12 || isJalaliLeapYear(year) ? 30 : 29;
      for (let day = 1; day <= length; day++) {
        const date = { year, month, day };
        assert.deepEqual(toJalali(toGregorian(date)), date);
      }
    }
  }
  const first = toGregorian({ year: 1300, month: 1, day: 1 });
  const last = toGregorian({ year: 1478, month: 12, day: isJalaliLeapYear(1478) ? 30 : 29 });
  assert.deepEqual(first, { year: 1921, month: 3, day: 21 });
  assert.deepEqual(last, { year: 2100, month: 3, day: 20 });
  assert.throws(() => toJalali({ ...first, day: first.day - 1 }), RangeError);
  assert.throws(() => toJalali({ ...last, day: last.day + 1 }), RangeError);
  assert.throws(() => toGregorian({ year: 1299, month: 12, day: 29 }), RangeError);
  assert.throws(() => toGregorian({ year: 1479, month: 1, day: 1 }), RangeError);
});

test('rejects invalid civil fields and unsupported leap-year inputs', () => {
  for (const date of [
    { year: 1404, month: 12, day: 30 }, { year: 1403, month: 7, day: 31 },
    { year: 1403, month: 0, day: 1 }, { year: 1403, month: 13, day: 1 },
    { year: 1403, month: 1, day: 0 }, { year: 1403, month: 1, day: 1.5 },
    { year: '1403', month: 1, day: 1 }, { year: NaN, month: 1, day: 1 },
  ]) {
    assert.throws(() => toGregorian(date), RangeError);
  }
  assert.throws(() => toJalali({ year: 2023, month: 2, day: 29 }), RangeError);
  for (const year of [0, -1, 10000, 2024.5, '2024', NaN, Infinity]) {
    assert.throws(() => isGregorianLeapYear(year), RangeError);
  }
  for (const year of [1299, 1479, 1400.5, '1403']) {
    assert.throws(() => isJalaliLeapYear(year), RangeError);
  }
});

test('strict parsing accepts full dates and explicit offsets in either calendar', () => {
  const cases = [
    ['1403-01-01', 'jalali', '2024-03-20T00:00:00.000Z'],
    ['۱۴۰۳-٠١-۰۱T۰۳:٣٠+۰۳:۳۰', 'jalali', '2024-03-20T00:00:00.000Z'],
    ['1403-12-30T00:00:00.007+03:30', 'jalali', '2025-03-19T20:30:00.007Z'],
    ['1403-01-01T00:00:00.1-03:30', 'jalali', '2024-03-20T03:30:00.100Z'],
    ['2024-02-29T12:05Z', 'gregorian', '2024-02-29T12:05:00.000Z'],
    ['2024-02-29T12:05:04.25+05:45', 'gregorian', '2024-02-29T06:20:04.250Z'],
    ['2024-03-01T00:00+23:59', 'gregorian', '2024-02-29T00:01:00.000Z'],
    ['0001-01-01', 'gregorian', '0001-01-01T00:00:00.000Z'],
    ['0099-12-31T23:59Z', 'gregorian', '0099-12-31T23:59:00.000Z'],
    ['1969-12-31T23:59:59Z', 'gregorian', '1969-12-31T23:59:59.000Z'],
    ['1970-01-01', 'gregorian', '1970-01-01T00:00:00.000Z'],
    ['9999-12-31', 'gregorian', '9999-12-31T00:00:00.000Z'],
  ];
  for (const [input, calendar, iso] of cases) {
    assert.equal(parseDate(input, calendar), Date.parse(iso), input);
  }
  assert.ok(Number.isNaN(parseDate('1403-01-01')));
});

test('rejects ambiguous inputs, overflow fields, and malformed offsets', () => {
  const cases = [
    '0000-01-01', '2024', '2024-02', '2024-2-29', '2024/02/29', '2023-02-29',
    '2024-13-01', '2024-01-00', '2024-02-29 ', '2024-02-29\n',
    '2024-02-29 12:05Z', '2024-02-29T12:05', '2024-02-29T24:00Z',
    '2024-02-29T12:60Z', '2024-02-29T12:05:60Z', '2024-02-29T12:05.1Z',
    '2024-02-29T12:05:04.0000Z', '2024-02-29T12:05:04+0330',
    '2024-02-29T12:05+24:00', '2024-02-29T12:05-03:60', '2024-02-29T12:05[Asia/Tehran]',
  ];
  for (const input of cases) {
    assert.ok(Number.isNaN(parseDate(input, 'gregorian')), input);
  }
  assert.ok(Number.isNaN(parseDate('1404-12-30', 'jalali')));
  assert.ok(Number.isNaN(parseDate('1479-01-01', 'jalali')));
  assert.ok(Number.isNaN(parseDate(null, 'gregorian')));
});

for (const zone of ['UTC', 'Asia/Tehran', 'America/New_York', 'Asia/Kathmandu']) {
  test(`core parsing is independent of host time and Date.parse in ${zone}`, () => {
    const output = execFileSync(process.execPath, ['-e', `
      const { parseDate } = require('./core.js');
      Date.parse = () => { throw new Error('native parser was called'); };
      console.log(JSON.stringify([
        parseDate('1402-12-20T02:30Z', 'jalali'),
        parseDate('2024-11-03T01:30-04:00', 'gregorian'),
        parseDate('2024-11-03T01:30-05:00', 'gregorian'),
        parseDate('۱۴۰۳-۰۱-۰۱', 'jalali'),
      ]));
    `], { cwd: root, env: { ...process.env, TZ: zone }, encoding: 'utf8' });
    assert.deepEqual(JSON.parse(output), [1710037800000, 1730611800000, 1730615400000, 1710892800000]);
  });
}
