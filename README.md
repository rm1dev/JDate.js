<p align="center">
    <img src="https://github.com/moghaddam24/JDate.js/blob/master/examples/logo.png?raw=true"><br/>
    Simple yet flexible Typescript | Javascript jalali date and time for developers
</p>
<p align="center">
    <a href="https://github.com/moghaddam24/JDate.js"><img src="https://img.shields.io/github/v/release/moghaddam24/JDate.js" alt="Downloads"></a>
    <a href="https://ci.appveyor.com/project/moghaddam24/jdate-js"><img src="https://img.shields.io/badge/build-passing-brightgreen" alt="Builds"></a>
    <a href="https://github.com/moghaddam24/JDate.js/issues"><img src="https://img.shields.io/github/issues/moghaddam24/JDate.js" alt="Issues"></a>
    <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/github/license/moghaddam24/JDate.js" alt="Licence"></a>
</p>

# JDate.js

## Installation
    npm i jdate.js

## Calendar playground

Open [examples/JDate.html](examples/JDate.html) from a local checkout or the
installed package. The playground runs offline in a modern browser, with a
system font fallback when the Vazirmatn CDN is unavailable. Convert
Jalali and Gregorian dates, parse timestamps, inspect expected and actual
results for individual cases, or sweep all 65,379 supported civil dates.

To run the TypeScript example from a checkout after `npm ci`:

```sh
npm exec -- esbuild examples/example.ts --bundle --platform=node | node
```

## Usage
### Typescript
    import 'jdate.js';

    let date = new Date();
    
    console.log("Normal format: " + date.echo("Y/m/d"));
    console.log("Jalali format: " + date.echoFa("Y/m/d"));

### CommonJS
    require('jdate.js');

    let date = new Date();
    
    console.log("Normal format: " + date.echo("Y/m/d"));
    console.log("Jalali format: " + date.echoFa("Y/m/d"));

### Browser
    <script src="https://cdn.jsdelivr.net/npm/jdate.js"></script>
    <script type="text/javascript">
      (function() {
        var date = new Date();
        console.log("Normal format: " + date.echo("Y/m/d"));
        console.log("Jalali format: " + date.echoFa("Y/m/d"));
      })();
    </script>
    

## new Date()

Loading the package adds methods to the native `Date` constructor and prototype.
The `jalali` property is populated by the date extensions when they synchronize or set the Jalali date.

    var date = new Date();
    console.log( date.echoFa() );
    console.log( date.echo() );
    console.log( date );
    
    ~~>    شنبه، 25 دی 1400 - 19:22:22
    ~~>    Sunday January 15 2022 - 19:22:22
    ~~>    Sat Jan 15 2022 19:22:22 GMT+0330 (Iran Standard Time)
    

## new Date(...).echo | echoFa

    var date = new Date(2019, 4, 3, 10, 33, 30, 0);
    console.log( date.echoFa("l، j F Y - H:i:s") );
    console.log( date.echo("l، j F Y - H:i:s") );
    
    ~~>     جمعه، 13 اردیبهشت 1398 - 10:33:30
    ~~>     Saturday، 3 May 2019 - 10:33:30

The English weekday names in `echo` are shifted by one day in the legacy formatter.
This also affects the default English format. The numeric `w` and `W` examples below
describe their existing values.

## Format guide
<table width="100%">
    <thead>
    <tr>
        <td width="72">Character</td>
        <td>Description</td>
        <td>Range</td>
        <td>Example</td>
    </tr>
    </thead>
    <tbody>
    <tr><td>a</td><td>Before noon and afternoon</td><td>ق.ظ - ب.ظ</td><td>ق.ظ</td></tr>
    <tr><td>b</td><td>Numeric representation of a season, without leading zeros</td><td>0-3</td><td>1</td></tr>
    <tr><td>d</td><td>Day of the month, 2 digits with leading zeros</td><td>01-31</td><td>13</td></tr>
    <tr><td>f</td><td>Season name</td><td>بهار-زمستان</td><td>بهار</td></tr>
    <tr><td>g</td><td>12-hour format of an hour without leading zeros</td><td>0-12</td><td>11</td></tr>
    <tr><td>h</td><td>12-hour format of an hour with leading zeros</td><td>00-12</td><td>03</td></tr>
    <tr><td>i</td><td>Minutes with leading zeros</td><td>00-59</td><td>13</td></tr>
    <tr><td>j</td><td>Day of the month without leading zeros</td><td>1-31</td><td>4</td></tr>
    <tr><td>l</td><td>A full textual representation of the day of the week</td><td>شنبه-جمعه</td><td>یکشنبه</td></tr>
    <tr><td>m</td><td>Numeric representation of a month, with leading zeros</td><td>01-12</td><td>02</td></tr>
    <tr><td>n</td><td>Numeric representation of a month, without leading zeros</td><td>1-12</td><td>2</td></tr>
    <tr><td>s</td><td>Seconds, with leading zeros</td><td>00-59</td><td>03</td></tr>
    <tr><td>t</td><td>Number of days in the given month</td><td>0-31</td><td>28</td></tr>
    <tr><td>u</td><td>Milliseconds without zero padding</td><td>0–999</td><td>28</td></tr>
    <tr><td>v</td><td>Short year display in letters</td><td>یک-نهصد و نود و نه</td><td>نود و هشت | چهارصد و دو</td></tr>
    <tr><td>w</td><td>Weekday with Saturday as 0 in both formatters</td><td>0–6</td><td>6</td></tr>
    <tr><td>W</td><td>Weekday with Sunday as 0 in echo, and Saturday as 0 in echoFa</td><td>0–6</td><td>6</td></tr>
    <tr><td>y</td><td>A two or three digit representation of a year</td><td>1-999</td><td>98 | 402</td></tr>
    <tr><td>A</td><td>Before noon and afternoon</td><td>بعد از ظهر - قبل از ظهر</td><td>قبل از ظهر</td></tr>
    <tr><td>D</td><td>Abbreviated weekday name</td><td>شن‍ - جم‍</td><td>سه</td></tr>
    <tr><td>F</td><td>A full textual representation of a month</td><td>فروردین - اسفند</td><td>اردیبهشت</td></tr>
    <tr><td>G</td><td>24-hour format of an hour without leading zeros</td><td>0–23</td><td>3</td></tr>
    <tr><td>H</td><td>24-hour format of an hour with leading zeros</td><td>00–23</td><td>03</td></tr>
    <tr><td>J</td><td>Day of the month in words</td><td>یک-سی و یک</td><td>سیزده</td></tr>
    <tr><td>L</td><td>Whether it’s a leap year</td><td>0-1</td><td>1</td></tr>
    <tr><td>M</td><td>A short textual representation of a month, two letters</td><td>فر-اس‍</td><td>ار</td></tr>
    <tr><td>O</td><td>Local offset from GMT in hours and minutes</td><td>-1200 to +1400</td><td>+0330</td></tr>
    <tr><td>V</td><td>Full year display in letters</td><td>صفر-...</td><td>یک هزار و سیصد و نود و هشت</td></tr>
    <tr><td>Y</td><td>A full numeric representation of a year, 4 digits</td><td>0-...</td><td>1398</td></tr>
    </tbody>
</table>

Both formatters use local time. At midnight, `g` and `h` yield `0` and `00`.
Numeric tokens in `echoFa` use Latin digits. Use `text.trnumToFa()` when
you want Persian digits. The legacy formatters interpret supported Latin letters
as tokens without an escape syntax, remove braces and ASCII commas, and throw for
an invalid `Date`.

## Date.parseJalali(...)

`Date.parseJalali` returns epoch milliseconds and uses the host's `Date.parse`
to select how to interpret the input. The following examples use
`Asia/Tehran`. In other zones, slash-delimited dates and local date-times can
produce different timestamps. The legacy heuristic can reinterpret Gregorian
dates at or before the Unix epoch as Jalali, and its Jalali branch can apply
the opposite sign to an explicit offset. For new input with an explicit
calendar, use the optional core parser below.

    Date.parseJalali("1399");                    ~~> 1584662400000 ~~> 1399/01/01 - 03:30:00
    Date.parseJalali("1399/02");                 ~~> 1587324600000 ~~> 1399/02/01 - 00:00:00
    Date.parseJalali("1399/02/13");              ~~> 1588361400000 ~~> 1399/02/13 - 00:00:00
    Date.parseJalali("1399/02/13 03:14:30");     ~~> 1588373070000 ~~> 1399/02/13 - 03:14:30
    Date.parseJalali("2019/05/03 01:02:03");     ~~> 1556829123000 ~~> 1398/02/13 - 01:02:03
    new Date(
        Date.parseJalali("1993/05/03 03:01:03")
    ).echoFa("Y/m/d - H:i:s")                   ~~> 1372/02/13 - 03:01:03


## Get Jalali Date Methods

These methods read dates and times from a native `Date`. Methods whose names
include `Jalali` are extensions, as is `getTimezone`. The time getters and
`getTimezoneOffset` are native JavaScript methods.
<table width="100%">
    <thead>
    <tr>
        <td>Method</td>
        <td>Description</td>
    </tr>
    </thead>
    <tbody>
    <tr><td>getJalaliDate()</td><td>Get the day as a number (1-31)</td></tr>
    <tr><td>getJalaliDay()</td><td>Get the weekday as a number (Saturday is 0, Friday is 6)</td></tr>
    <tr><td>getJalaliFullYear()</td><td>Get the year as a four digit number (yyyy)</td></tr>
    <tr><td>getJalaliShortYear()</td><td>Get the year as a two or three digit number (yy | yyy)</td></tr>
    <tr><td>getHours()</td><td>Get the hour (0-23)</td></tr>
    <tr><td>getMilliseconds()</td><td>Get the millisecond (0-999)</td></tr>
    <tr><td>getMinutes()</td><td>Get the minute (0-59)</td></tr>
    <tr><td>getJalaliMonth()</td><td>Get the month as a number (0-11)</td></tr>
    <tr><td>getSeconds()</td><td>Get the second (0-59)</td></tr>
    <tr><td>getTime()</td><td>Get the time (milliseconds)</td></tr>
    <tr><td>getTimezone()</td><td>Local offset from GMT as a string such as +0330</td></tr>
    <tr><td>getTimezoneOffset()</td><td>Difference between UTC and Local Time</td></tr>
    <tr><td>isJalaliLeapYear()</td><td>Whether it’s a leap year (0-1)</td></tr>
    </tbody>
</table>

## Set Jalali Date Methods

`setJalali` takes a zero-based month, mutates the receiver, and returns it.
With exactly three arguments it uses the native `setFullYear`, which
normally preserves local time and milliseconds. With one or more arguments
in the other forms, it defaults omitted time fields to zero and sets
milliseconds to zero. An argument passed explicitly as `undefined` still
counts toward the arity. With no arguments it returns `NaN`.

The `jalali` property can hold stale fields after a native setter. Call
`jalaliSync()` or one of the Jalali year, month, or date getters to refresh it.
The remaining setters in the table are native JavaScript methods.

<table width="100%">
    <thead>
    <tr>
        <td>Method</td>
        <td>Description</td>
    </tr>
    </thead>
    <tbody>
    <tr><td>setJalali(year, [month, date, hours, minutes, seconds])</td><td>Set jalali date</td></tr>
    <tr><td>setHours(hours, min, sec, ms)</td><td>Set the hour (0-23)</td></tr>
    <tr><td>setMilliseconds(ms)</td><td>Set the milliseconds (0-999)</td></tr>
    <tr><td>setMinutes(min, sec, ms)</td><td>Set the minutes (0-59)</td></tr>
    <tr><td>setSeconds(sec, ms)</td><td>Set the seconds (0-59)</td></tr>
    <tr><td>setTime(ms)</td><td>Set the time (milliseconds)</td></tr>
    </tbody>
</table>

## Legacy helpers

- `Date.jalaliToGregorian(year, month, date)` and
  `Date.gregorianToJalali(year, month, date)` use zero-based months in their
  arguments and in the returned `{year, month, date}` objects.
  Both directions and the leap-year query share the same day-count arithmetic.
  Historical Jalali dates are calculated by extending the modern 33-year cycle
  backwards as a proleptic model. Corrected historical results can differ
  from earlier releases.
- `Date.isLeapYear(year)` and `Date.isJalaliLeapYear(year)` return the numbers
  `0` and `1`. The instance versions use the instance's year.
  `Date.realWeekNumber(index)` converts a `getDay()` index to Saturday-first
  numbering. `date.realWeekNumber()` does this for the receiver.
- `String.trnumToFa(value)` converts Latin digits to Persian digits.
  `String.trnumToEn(value)` converts Persian and Arabic-Indic digits to
  Latin digits. Both have instance forms. `text.cut(left, right, withBoth)`
  extracts between delimiters case-insensitively and can include the delimiters.
- `Number.ziroPad(number)` and `number.ziroPad()` add a leading zero for
  values below 10. `Number.toEnglishWords` and `Number.toPersianWords` supply
  the legacy formatter's number words.
- `Array.chunk(array, size)` splits a value that supports `slice` into
  chunks. Use a positive integer for `size`. With a nonempty array and
  size zero, the legacy function fails to terminate.

## Optional calendar core

Import `jdate.js/core.js` to use the pure API without registering the legacy
extensions. In CommonJS, use `require('jdate.js/core.js')`.

```ts
import { toGregorian, toJalali, parseDate } from 'jdate.js/core.js';

toGregorian({ year: 1403, month: 1, day: 1 }); // { year: 2024, month: 3, day: 20 }
toJalali({ year: 2024, month: 3, day: 20 });    // { year: 1403, month: 1, day: 1 }
parseDate('۱۴۰۳-۰۱-۰۱T03:30+03:30', 'jalali'); // 1710892800000
```

- Conversion uses integer, one-based `{year, month, day}` fields. The
  supported interval is Jalali 1300–1478 inclusive, equivalent to
  Gregorian 1921-03-21 through 2100-03-20. The arithmetic is checked against
  published calendars for recent Nowruz and Esfand boundaries.
- `isJalaliLeapYear(year)` returns a boolean within 1300–1478.
  `isGregorianLeapYear(year)` returns a boolean within 1–9999. Conversion
  and leap-year methods throw `RangeError` on invalid or unsupported input.
- `parseDate(text, calendar)` requires `'jalali'` or `'gregorian'` and
  returns epoch milliseconds, or `NaN` for invalid input. It accepts a
  date-only `YYYY-MM-DD` at UTC midnight, or a date-time with
  `THH:mm`, optional seconds, and a required `Z` or `±HH:mm` offset.
  Seconds can include one to three fractional digits. Offsets range
  through `±23:59`. Gregorian parsing accepts years `0001`–`9999`.
  Jalali parsing uses the conversion interval. Persian and Arabic-Indic
  digits are accepted. Partial dates, local times without offsets and
  named time zones are outside the grammar.

## Development

```sh
npm ci
npm run build
npm run typecheck
npm run check:dist
npm test
npx --no-install playwright-core install chromium
npm run test:browser
```

The compatibility tests check the packed artifact and run timestamp fixtures
in UTC, Tehran, New York and Kathmandu. Set `JDATE_CHROME_PATH` to use an
installed Chrome executable for the browser test.

`date.extensions.ts` contains the shared calendar source. The build emits the
legacy scripts and their declarations in `dist/`, and emits the optional
`core.js`, `core.d.ts`, and the playground's browser bundle from the same calendar code.

## License

JDate.js is available under the [MIT license](https://opensource.org/licenses/MIT).
