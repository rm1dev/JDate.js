const dateCoverage = (() => {
  const { toGregorian, toJalali, parseDate, isJalaliLeapYear, isGregorianLeapYear } = JDateCore;
  const dayInMs = 86_400_000;
  const firstDay = Date.UTC(1921, 2, 21);
  const lastDay = Date.UTC(2100, 2, 20);
  const dayCount = (lastDay - firstDay) / dayInMs + 1;
  const number = new Intl.NumberFormat('en-US');
  const iso = ({ year, month, day }) =>
    [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
  const civil = text => {
    const normalized = text.replace(/[٠-٩۰-۹]/g,
      digit => String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) throw new RangeError('Enter a date in YYYY-MM-DD format.');
    const [year, month, day] = normalized.split('-').map(Number);
    return { year, month, day };
  };
  const convert = (text, calendar) => {
    const date = civil(text);
    const destination = calendar === 'jalali' ? toGregorian(date) : toJalali(date);
    return { source: iso(date), destination: iso(destination) };
  };
  const parse = (text, calendar) => {
    const result = parseDate(text, calendar);
    return Number.isNaN(result) ? 'NaN' : new Date(result).toISOString();
  };
  const cases = [];

  function pair(name, category, jalali, gregorian) {
    cases.push({
      name, category, input: jalali + ' ↔ ' + gregorian, expected: jalali + ' ↔ ' + gregorian,
      example: { calendar: 'jalali', operation: 'convert', input: jalali },
      run: () => convert(gregorian, 'gregorian').destination + ' ↔ ' + convert(jalali, 'jalali').destination,
    });
  }

  function parsing(name, input, calendar, expected) {
    cases.push({
      name, category: expected === 'NaN' ? 'Invalid' : 'Parsing', input, expected,
      example: { input, calendar, operation: 'parse' },
      run: () => parse(input, calendar),
    });
  }

  function rejection(name, input, calendar) {
    cases.push({
      name, category: 'Invalid', input, expected: 'RangeError',
      example: { input, calendar, operation: 'convert' },
      run: () => convert(input, calendar),
    });
  }

  function check(name, category, input, expected, run) {
    cases.push({ name, category, input, expected, run });
  }

  pair('Nowruz 1403', 'Boundaries', '1403-01-01', '2024-03-20');
  pair('Leap Esfand', 'Leap years', '1403-12-30', '2025-03-20');
  pair('First supported date', 'Boundaries', '1300-01-01', '1921-03-21');
  pair('Last supported date', 'Boundaries', '1478-12-30', '2100-03-20');
  parsing('Persian + Arabic digits', '۱۴۰۳-٠١-۰۱T۰۳:٣٠+۰۳:۳۰', 'jalali', '2024-03-20T00:00:00.000Z');
  rejection('Esfand overflow', '1404-12-30', 'jalali');
  pair('Nowruz 1404', 'Boundaries', '1404-01-01', '2025-03-21');
  pair('Common Esfand', 'Leap years', '1404-12-29', '2026-03-20');
  pair('Nowruz 1405', 'Boundaries', '1405-01-01', '2026-03-21');
  pair('Gregorian leap day', 'Leap years', '1402-12-10', '2024-02-29');
  pair('Last 31-day month', 'Boundaries', '1403-06-31', '2024-09-21');
  pair('First 30-day month', 'Boundaries', '1403-07-01', '2024-09-22');
  check('Localized civil date', 'Boundaries', '۱۴۰۳-٠١-۰۱', '2024-03-20',
    () => convert('۱۴۰۳-٠١-۰۱', 'jalali').destination);
  check('Jalali leap-year flag', 'Leap years', '1403 / 1404', 'true / false',
    () => isJalaliLeapYear(1403) + ' / ' + isJalaliLeapYear(1404));
  check('Gregorian century rule', 'Leap years', '1900 / 2000 / 2100', 'false / true / false',
    () => [1900, 2000, 2100].map(isGregorianLeapYear).join(' / '));

  parsing('Date only at midnight', '1403-01-01', 'jalali', '2024-03-20T00:00:00.000Z');
  parsing('Offset crosses midnight', '1403-12-30T00:00:00.007+03:30', 'jalali', '2025-03-19T20:30:00.007Z');
  parsing('Negative offset', '1403-01-01T00:00:00.1-03:30', 'jalali', '2024-03-20T03:30:00.100Z');
  parsing('Fractional hour offset', '2024-02-29T12:05:04.25+05:45', 'gregorian', '2024-02-29T06:20:04.250Z');
  parsing('Largest positive offset', '2024-03-01T00:00+23:59', 'gregorian', '2024-02-29T00:01:00.000Z');
  parsing('First Gregorian parse year', '0001-01-01', 'gregorian', '0001-01-01T00:00:00.000Z');
  parsing('Last Gregorian parse year', '9999-12-31', 'gregorian', '9999-12-31T00:00:00.000Z');
  parsing('Before the Unix epoch', '1969-12-31T23:59:59Z', 'gregorian', '1969-12-31T23:59:59.000Z');
  parsing('Unix epoch', '1970-01-01', 'gregorian', '1970-01-01T00:00:00.000Z');
  parsing('Repeated local hour (EDT)', '2024-11-03T01:30-04:00', 'gregorian', '2024-11-03T05:30:00.000Z');
  parsing('Repeated local hour (EST)', '2024-11-03T01:30-05:00', 'gregorian', '2024-11-03T06:30:00.000Z');

  rejection('Before Jalali range', '1299-12-29', 'jalali');
  rejection('After Jalali range', '1479-01-01', 'jalali');
  rejection('Before Gregorian range', '1921-03-20', 'gregorian');
  rejection('After Gregorian range', '2100-03-21', 'gregorian');
  rejection('Non-leap February 29', '2023-02-29', 'gregorian');
  rejection('Month 13', '1403-13-01', 'jalali');
  rejection('Day 31 in Mehr', '1403-07-31', 'jalali');
  rejection('Day zero', '1403-01-00', 'jalali');
  rejection('Strict civil date separators', '1403/01/01', 'jalali');
  parsing('Missing month and day', '1403', 'jalali', 'NaN');
  parsing('Missing offset', '2024-02-29T12:05', 'gregorian', 'NaN');
  parsing('Hour 24', '2024-02-29T24:00Z', 'gregorian', 'NaN');
  parsing('Offset outside range', '2024-02-29T12:05+24:00', 'gregorian', 'NaN');
  parsing('Named time zone', '2024-02-29T12:05[Asia/Tehran]', 'gregorian', 'NaN');
  parsing('Gregorian year zero', '0000-01-01', 'gregorian', 'NaN');

  check('Format in both calendars', 'Legacy', 'new Date(2024, 2, 20)', '1403/01/01 · 2024/03/20', () => {
    const date = new Date(2024, 2, 20);
    return date.echoFa('Y/m/d') + ' · ' + date.echo('Y/m/d');
  });
  check('Set Jalali date', 'Legacy', 'setJalali(1403, 0, 1, 13, 30, 0)', '2024/03/20 13:30:00',
    () => new Date(0).setJalali(1403, 0, 1, 13, 30, 0).echo('Y/m/d H:i:s'));
  check('Parse local date', 'Legacy', "Date.parseJalali('۱۴۰۳/۰۱/۰۱')", '1403/01/01',
    () => new Date(Date.parseJalali('۱۴۰۳/۰۱/۰۱')).echoFa('Y/m/d'));
  check('Saturday-first weekday', 'Legacy', 'new Date(2024, 2, 23)', '0 · 6',
    () => new Date(2024, 2, 23).echo('w · W'));

  function roundTrip(time) {
    const utc = new Date(time);
    const original = { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
    const jalali = toJalali(original);
    const returned = toGregorian(jalali);
    if (original.year !== returned.year || original.month !== returned.month || original.day !== returned.day) {
      throw new Error(iso(original) + ' → ' + iso(jalali) + ' → ' + iso(returned));
    }
  }

  return { cases, dayCount, dayInMs, firstDay, lastDay, number, iso, convert, roundTrip };
})();
