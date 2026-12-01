"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDate = exports.isGregorianLeapYear = exports.isJalaliLeapYear = exports.toJalali = exports.toGregorian = void 0;
var MS_PER_DAY = 86400000;
var DAYS_PER_GREGORIAN_CYCLE = 146097;
var DAYS_PER_JALALI_CYCLE = 12053;
var MIN_JALALI_YEAR = 1300;
var MAX_JALALI_YEAR = 1478;
var GREGORIAN_MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function gregorianDay(year, month, day) {
    // A Gregorian 400-year cycle repeats exactly. Keep Date's UTC calculation
    // inside a single cycle so the date conversion is independent of TimeClip.
    var cycles = Math.floor((year - 2000) / 400);
    var yearInCycle = year - cycles * 400;
    if (month < 1 || month > 12)
        return NaN;
    var firstOfMonth = new Date(0).setUTCFullYear(yearInCycle, month - 1, 1) / MS_PER_DAY;
    return firstOfMonth + cycles * DAYS_PER_GREGORIAN_CYCLE + day - 1;
}
function gregorianFromDay(serial) {
    var cycles = Math.floor(serial / DAYS_PER_GREGORIAN_CYCLE);
    var utc = new Date((serial - cycles * DAYS_PER_GREGORIAN_CYCLE) * MS_PER_DAY);
    return {
        year: utc.getUTCFullYear() + cycles * 400,
        month: utc.getUTCMonth() + 1,
        day: utc.getUTCDate(),
    };
}
function jalaliLeapDaysBefore(year) {
    // Extend the library's modern 33-year phase as a proleptic arithmetic calendar.
    var elapsed = year - 1210;
    var cycles = Math.floor(elapsed / 33);
    var yearsInCycle = elapsed - cycles * 33;
    return 8 * cycles + Math.floor((yearsInCycle + 3) / 4);
}
var FIRST_JALALI_DAY = gregorianDay(1921, 3, 21);
var FIRST_JALALI_LEAP_COUNT = jalaliLeapDaysBefore(MIN_JALALI_YEAR);
function jalaliYearStart(year) {
    return FIRST_JALALI_DAY + (year - MIN_JALALI_YEAR) * 365
        + jalaliLeapDaysBefore(year) - FIRST_JALALI_LEAP_COUNT;
}
var END_JALALI_DAY = jalaliYearStart(MAX_JALALI_YEAR + 1);
function inRange(value, min, max) {
    return typeof value === 'number' && value >= min && value <= max && Math.floor(value) === value;
}
function gregorianLeap(year) {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
function jalaliLeap(year) {
    return jalaliYearStart(year + 1) - jalaliYearStart(year) === 366;
}
function isGregorianLeapYear(year) {
    if (!inRange(year, 1, 9999))
        throw new RangeError('Gregorian year must be an integer in 1..9999');
    return gregorianLeap(year);
}
exports.isGregorianLeapYear = isGregorianLeapYear;
function isJalaliLeapYear(year) {
    if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR)) {
        throw new RangeError('Jalali year must be an integer in 1300..1478');
    }
    return jalaliLeap(year);
}
exports.isJalaliLeapYear = isJalaliLeapYear;
function jalaliDay(year, month, day) {
    var startOfMonth = month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30;
    return jalaliYearStart(year) + startOfMonth + day - 1;
}
function jalaliFromDay(serial) {
    var cycles = Math.floor((serial - FIRST_JALALI_DAY) / DAYS_PER_JALALI_CYCLE);
    var cycleYear = MIN_JALALI_YEAR + cycles * 33;
    var candidateYear = cycleYear + Math.floor((serial - jalaliYearStart(cycleYear)) / 365);
    var year = serial < jalaliYearStart(candidateYear) ? candidateYear - 1 : candidateYear;
    var dayOfYear = serial - jalaliYearStart(year);
    if (dayOfYear < 186) {
        return { year: year, month: Math.floor(dayOfYear / 31) + 1, day: dayOfYear % 31 + 1 };
    }
    var remaining = dayOfYear - 186;
    return { year: year, month: Math.floor(remaining / 30) + 7, day: remaining % 30 + 1 };
}
function civilDay(date, calendar) {
    if (date === null || typeof date !== 'object')
        return NaN;
    var year = date.year, month = date.month, day = date.day;
    if (calendar === 'gregorian') {
        if (!inRange(year, 1, 9999) || !inRange(month, 1, 12))
            return NaN;
        var length_1 = month === 2 && gregorianLeap(year) ? 29 : GREGORIAN_MONTH_LENGTHS[month - 1];
        return inRange(day, 1, length_1) ? gregorianDay(year, month, day) : NaN;
    }
    if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR) || !inRange(month, 1, 12))
        return NaN;
    var length = month <= 6 ? 31 : month === 12 && !jalaliLeap(year) ? 29 : 30;
    return inRange(day, 1, length) ? jalaliDay(year, month, day) : NaN;
}
/** Convert a one-based Jalali date in 1300..1478 to a Gregorian civil date. */
function toGregorian(date) {
    var serial = civilDay(date, 'jalali');
    if (isNaN(serial))
        throw new RangeError('Invalid or unsupported Jalali date');
    return gregorianFromDay(serial);
}
exports.toGregorian = toGregorian;
/** Convert a one-based Gregorian date in 1921-03-21..2100-03-20 to Jalali. */
function toJalali(date) {
    var serial = civilDay(date, 'gregorian');
    if (isNaN(serial) || serial < FIRST_JALALI_DAY || serial >= END_JALALI_DAY) {
        throw new RangeError('Invalid Gregorian date or date outside the Jalali conversion interval');
    }
    return jalaliFromDay(serial);
}
exports.toJalali = toJalali;
var DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(?:Z|([+-])(\d{2}):(\d{2})))?$/;
/** Parse a complete date or explicitly zoned date-time to epoch milliseconds. */
function parseDate(input, calendar) {
    if (typeof input !== 'string' || (calendar !== 'jalali' && calendar !== 'gregorian'))
        return NaN;
    var normalized = input.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, function (digit) {
        var code = digit.charCodeAt(0);
        return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
    });
    var match = DATE_PATTERN.exec(normalized);
    if (!match)
        return NaN;
    var year = match[1], month = match[2], day = match[3], _a = match[4], hour = _a === void 0 ? '0' : _a, _b = match[5], minute = _b === void 0 ? '0' : _b, _c = match[6], second = _c === void 0 ? '0' : _c, _d = match[7], fraction = _d === void 0 ? '' : _d, sign = match[8], _e = match[9], offsetHour = _e === void 0 ? '0' : _e, _f = match[10], offsetMinute = _f === void 0 ? '0' : _f;
    var hours = Number(hour);
    var minutes = Number(minute);
    var seconds = Number(second);
    var offsetHours = Number(offsetHour);
    var offsetMinutes = Number(offsetMinute);
    if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59)
        return NaN;
    var serial = civilDay({ year: Number(year), month: Number(month), day: Number(day) }, calendar);
    var offset = (sign === '-' ? -1 : 1) * (offsetHours * 60 + offsetMinutes);
    var millis = Number((fraction + '000').slice(0, 3));
    return serial * MS_PER_DAY + ((hours * 60 + minutes - offset) * 60 + seconds) * 1000 + millis;
}
exports.parseDate = parseDate;
