"use strict";
/**
 * Jalali date for typescript | javascript
 *
 * @author Reza Moghaddam [rm1.ir] @rm1dev
 * @version 3.1.0
 */
String.prototype.cut = function (left, right, withBoth) {
    if (withBoth === void 0) { withBoth = false; }
    var str = this.slice(this.toLowerCase().indexOf(left.toString().toLowerCase())).substr(left.toString().length);
    var leftLen = str.slice(str.toLowerCase().indexOf(right.toString().toLowerCase())).toString().length;
    leftLen = leftLen ? -(leftLen) : str.toString().length;
    str = str.slice(0, leftLen);
    if (withBoth) {
        str = left + str + right;
    }
    return str;
};
String.prototype.trnumToFa = function () {
    return String.trnumToFa(this);
};
String.prototype.trnumToEn = function () {
    return String.trnumToEn(this);
};
String.trnumToFa = function (str) {
    if (typeof str === "number") {
        str = str.toString();
    }
    return str.replace(/0/g, "۰")
        .replace(/1/g, "۱")
        .replace(/2/g, "۲")
        .replace(/3/g, "۳")
        .replace(/4/g, "۴")
        .replace(/5/g, "۵")
        .replace(/6/g, "۶")
        .replace(/7/g, "۷")
        .replace(/8/g, "۸")
        .replace(/9/g, "۹");
};
String.trnumToEn = function (str) {
    if (typeof str === "number") {
        str = str.toString();
    }
    return str.replace(/[۰٠]/g, "0")
        .replace(/[۱١]/g, "1")
        .replace(/[۲٢]/g, "2")
        .replace(/[۳٣]/g, "3")
        .replace(/[۴٤]/g, "4")
        .replace(/[۵٥]/g, "5")
        .replace(/[۶٦]/g, "6")
        .replace(/[۷٧]/g, "7")
        .replace(/[۸٨]/g, "8")
        .replace(/[۹٩]/g, "9");
};
var jalaliMonths = [
    { long: "فروردین", short: "فر" }, { long: "اردیبهشت", short: "ار" }, { long: "خرداد", short: "خر" },
    { long: "تیر", short: "تی‍" }, { long: "مرداد", short: "مر" }, { long: "شهریور", short: "شه‍" },
    { long: "مهر", short: "مه‍" }, { long: "آبان", short: "آب‍" }, { long: "آذر", short: "آذر" },
    { long: "دی", short: "دی" }, { long: "بهمن", short: "به‍" }, { long: "اسفند", short: "اس‍" }
], jalaliSeasons = [{ long: "بهار", short: "به‍" }, { long: "تابستان", short: "تا" }, { long: "پاییز", short: "پا" }, { long: "زمستان", short: "زم‍" }], jalaliWeeks = [{ long: "شنبه", short: "شن‍" }, { long: "یکشنبه", short: "یک" }, { long: "دوشنبه", short: "دو" }, { long: "سه‌شنبه", short: "سه" }, { long: "چهارشنبه", short: "چه‍" }, { long: "پنج‌شنبه", short: "پن‍" }, { long: "جمعه", short: "جم‍" }], monthNames = [{ long: "January", short: "Jan" }, { long: "February", short: "Feb" }, { long: "March", short: "Mar" }, { long: "April", short: "Apr" }, { long: "May", short: "May" }, { long: "June", short: "Jun" }, { long: "July", short: "Jul" }, { long: "August", short: "Aug" }, { long: "September", short: "Sep" }, { long: "October", short: "Oct" }, { long: "November", short: "Nov" }, { long: "December", short: "Dec" }], seasonNames = [{ long: "Spring", short: "Spr" }, { long: "Summer", short: "Sum" }, { long: "Fall", short: "Fal" }, { long: "Winter", short: "Win" }], weekNames = [{ long: "Sunday", short: "Sun" }, { long: "Monday", short: "Mon" }, { long: "Tuesday", short: "Tue" }, { long: "Wednesday", short: "Wed" }, { long: "Thursday", short: "Thu" }, { long: "Friday", short: "Fri" }, { long: "Saturday", short: "Sat" }];
(function () {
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
    function isJalaliLeapYear(year) {
        if (!inRange(year, MIN_JALALI_YEAR, MAX_JALALI_YEAR)) {
            throw new RangeError('Jalali year must be an integer in 1300..1478');
        }
        return jalaliLeap(year);
    }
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
    /** Convert a one-based Gregorian date in 1921-03-21..2100-03-20 to Jalali. */
    function toJalali(date) {
        var serial = civilDay(date, 'gregorian');
        if (isNaN(serial) || serial < FIRST_JALALI_DAY || serial >= END_JALALI_DAY) {
            throw new RangeError('Invalid Gregorian date or date outside the Jalali conversion interval');
        }
        return jalaliFromDay(serial);
    }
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
    // END SHARED CALENDAR
    // Adapt the shared calendar to the legacy zero-based, permissive inputs.
    Date.jalaliToGregorian = function (year, month, day) {
        var serial = jalaliDay(parseInt(String.trnumToEn(year)), parseInt(String.trnumToEn(month)) + 1, parseInt(String.trnumToEn(day)));
        var date = gregorianFromDay(serial);
        // The former month search fell through to December for a NaN day.
        return { year: date.year, month: isNaN(serial) ? 11 : date.month - 1, date: date.day };
    };
    Date.gregorianToJalali = function (year, month, day) {
        var serial = gregorianDay(parseInt(String.trnumToEn(year)), parseInt(String.trnumToEn(month)) + 1, parseInt(String.trnumToEn(day)));
        var date = jalaliFromDay(serial);
        return { year: date.year, month: date.month - 1, date: date.day };
    };
    Date.parseJalali = function (string) {
        string = string.trnumToEn();
        var dateTime = Date.parse(string);
        if (Number.isNaN(dateTime)) {
            return NaN;
        }
        else if (dateTime > 0) {
            return dateTime;
        }
        else {
            var match = /^(\d|\d\d|\d\d\d\d)(?:([-\/])(\d{1,2})(?:\2(\d|\d\d|\d\d\d\d))?)?(([ T])(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|([+-])(\d{2})(?::?(\d{2}))?)?)?$/.exec(string);
            if (!match)
                return NaN;
            var date = [];
            date.separator = match[2];
            date.delimiter = match[6];
            date.year = +match[1];
            date.month = +(match[3]) - 1 || 0;
            date.date = +match[4] || 1;
            date.hours = +match[7] || 0;
            date.minutes = +match[8] || 0;
            date.seconds = +match[9] || 0;
            date.milliSeconds = +('0.' + (match[10] || '0')) * 1000;
            date.isISO = (date.separator != '/') && (date.delimiter != ' ');
            date.timeZone = match[11];
            date.isNonLocal = date.isISO && (date.timeZone || !match[5]);
            date.timeZoneOffset = (match[12] == '-' ? -1 : 1) * ((+match[13] || 0) * 60 + (+match[14] || 0));
            var gdt = Date.jalaliToGregorian(date.year, date.month, date.date);
            var gd = new Date(gdt.year, gdt.month, gdt.date, date.hours, date.minutes, date.seconds, date.milliSeconds);
            if (date.isNonLocal) {
                gd.setUTCMinutes(gd.getUTCMinutes() - gd.getTimezoneOffset() + date.timeZoneOffset);
            }
            return gd.getTime();
        }
    };
    Date.isLeapYear = function (year) {
        return gregorianLeap(year) ? 1 : 0;
    };
    Date.isJalaliLeapYear = function (year) {
        var numericYear = typeof year === 'number' ? year : parseInt(year);
        return Math.floor(numericYear) === numericYear && jalaliLeap(numericYear) ? 1 : 0;
    };
})();
Date.realWeekNumber = function (weekNumber) {
    weekNumber = parseInt(String(weekNumber));
    return weekNumber == 6 ? 0 : weekNumber + 1;
};
Date.prototype.setJalali = function (year, month, date, hours, minutes, seconds) {
    if (arguments.length > 0) {
        var gd = void 0;
        if (arguments.length == 3) {
            gd = Date.jalaliToGregorian(year, month, date);
            this.setFullYear(gd.year, gd.month, gd.date);
        }
        else {
            month = month || 0;
            date = date || 1;
            hours = hours || 0;
            minutes = minutes || 0;
            seconds = seconds || 0;
            gd = Date.jalaliToGregorian(year, month, date);
            var ts = Date.parse("".concat(gd.year, "/").concat(gd.month + 1, "/").concat(gd.date, " ").concat(hours, ":").concat(minutes, ":").concat(seconds));
            this.setTime(ts);
        }
        this.jalali = { year: year, month: month, date: date };
        return this;
    }
    else {
        return NaN;
    }
};
Date.prototype.jalaliSync = function () {
    this.jalali = Date.gregorianToJalali(this.getFullYear(), this.getMonth(), this.getDate());
};
Date.prototype.getJalaliFullYear = function () {
    this.jalaliSync();
    return this.jalali.year;
};
Date.prototype.getJalaliMonth = function () {
    this.jalaliSync();
    return this.jalali.month;
};
Date.prototype.getJalaliDate = function () {
    this.jalaliSync();
    return this.jalali.date;
};
Date.prototype.getJalaliDay = function () {
    return this.getDay() == 6 ? 0 : this.getDay() + 1;
};
Date.prototype.getJalaliShortYear = function () {
    var jy = this.getJalaliFullYear();
    return (jy >= 1300 && jy < 1400) ? parseInt(jy.toString().slice(2)) : parseInt(jy.toString().slice(1));
};
Date.prototype.getTimezone = function () {
    return this.toString().cut('GMT', ' ');
};
Date.prototype.isJalaliLeapYear = function () {
    return Date.isJalaliLeapYear(this.getJalaliFullYear());
};
Date.prototype.isLeapYear = function () {
    return Date.isLeapYear(this.getFullYear());
};
Date.prototype.realWeekNumber = function () {
    return Date.realWeekNumber(this.getDay());
};
Date.prototype.echoFa = function (format) {
    this.jalaliSync();
    var jy = this.jalali.year, jm = this.jalali.month, jd = this.jalali.date, jw = this.realWeekNumber(), leapYear = Date.isJalaliLeapYear(jy), jyShort = (jy >= 1300 && jy < 1400) ? parseInt(jy.toString().slice(2)) : parseInt(jy.toString().slice(1)), jtz = this.getTimezone();
    format = format || "l، j F Y - H:i:s";
    format = jdEncodeVars(format);
    format = format.replace(/{a}/g, (this.getHours() < 12) ? 'ق.ظ' : 'ب.ظ');
    format = format.replace(/{b}/g, String(Math.trunc((jm + 1) / 3.1)));
    format = format.replace(/{d}/g, Number.ziroPad(jd));
    format = format.replace(/{f}/g, jalaliSeasons[Math.trunc((jm + 1) / 3.1)].long);
    format = format.replace(/{g}/g, String(this.getHours() <= 12 ? this.getHours() : this.getHours() - 12));
    format = format.replace(/{h}/g, this.getHours() <= 12 ? Number.ziroPad(this.getHours()) : Number.ziroPad(this.getHours() - 12));
    format = format.replace(/{i}/g, Number.ziroPad(this.getMinutes()));
    format = format.replace(/{j}/g, String(jd));
    format = format.replace(/{l}/g, jalaliWeeks[jw].long);
    format = format.replace(/{m}/g, Number.ziroPad(jm + 1));
    format = format.replace(/{n}/g, String(jm + 1));
    format = format.replace(/{s}/g, Number.ziroPad(this.getSeconds()));
    format = format.replace(/{t}/g, String(((jm + 1) != 12) ? (31 - Math.trunc((jm + 1) / 6.5)) : (leapYear + 29)));
    format = format.replace(/{u}/g, String(this.getMilliseconds()));
    format = format.replace(/{v}/g, Number.toPersianWords(jyShort));
    format = format.replace(/{w}/g, String(jw));
    format = format.replace(/{y}/g, String(jyShort));
    format = format.replace(/{A}/g, (this.getHours() < 12) ? 'قبل از ظهر' : 'بعد از ظهر');
    format = format.replace(/{D}/g, jalaliWeeks[jw].short);
    format = format.replace(/{F}/g, jalaliMonths[jm].long);
    format = format.replace(/{G}/g, String(this.getHours()));
    format = format.replace(/{H}/g, Number.ziroPad(this.getHours()));
    format = format.replace(/{J}/g, Number.toPersianWords(jd));
    format = format.replace(/{L}/g, String(leapYear));
    format = format.replace(/{M}/g, jalaliMonths[jm].short);
    format = format.replace(/{O}/g, jtz);
    format = format.replace(/{V}/g, Number.toPersianWords(jy));
    format = format.replace(/{W}/g, String(this.getJalaliDay()));
    format = format.replace(/{Y}/g, String(jy));
    format = format.replace(/[{,}]/g, '');
    return format;
};
Date.prototype.echo = function (format) {
    this.jalaliSync();
    var gy = this.getFullYear(), gm = this.getMonth(), gd = this.getDate(), gw = this.realWeekNumber(), leapYear = Date.isLeapYear(gy), gyShort = parseInt(gy.toString().slice(2)), gtz = this.getTimezone();
    format = format || "l, F j, Y - H:i:s";
    format = jdEncodeVars(format);
    format = format.replace(/{a}/g, (this.getHours() < 12) ? 'AM' : 'PM');
    format = format.replace(/{b}/g, String(Math.trunc((gm + 1) / 3.1)));
    format = format.replace(/{d}/g, Number.ziroPad(gd));
    format = format.replace(/{f}/g, seasonNames[Math.trunc((gm + 1) / 3.1)].long);
    format = format.replace(/{g}/g, String(this.getHours() <= 12 ? this.getHours() : this.getHours() - 12));
    format = format.replace(/{h}/g, this.getHours() <= 12 ? Number.ziroPad(this.getHours()) : Number.ziroPad(this.getHours() - 12));
    format = format.replace(/{i}/g, Number.ziroPad(this.getMinutes()));
    format = format.replace(/{j}/g, String(gd));
    format = format.replace(/{l}/g, weekNames[gw].long);
    format = format.replace(/{m}/g, Number.ziroPad(gm + 1));
    format = format.replace(/{n}/g, String(gm + 1));
    format = format.replace(/{s}/g, Number.ziroPad(this.getSeconds()));
    format = format.replace(/{t}/g, String(new Date(gy, gm + 1, 0).getDate()));
    format = format.replace(/{u}/g, String(this.getMilliseconds()));
    format = format.replace(/{v}/g, Number.toEnglishWords(gyShort));
    format = format.replace(/{w}/g, String(gw));
    format = format.replace(/{y}/g, String(gyShort));
    format = format.replace(/{A}/g, (this.getHours() < 12) ? 'Before Noon' : 'After Noon');
    format = format.replace(/{D}/g, weekNames[gw].short);
    format = format.replace(/{F}/g, monthNames[gm].long);
    format = format.replace(/{G}/g, String(this.getHours()));
    format = format.replace(/{H}/g, Number.ziroPad(this.getHours()));
    format = format.replace(/{J}/g, Number.toEnglishWords(gd));
    format = format.replace(/{L}/g, String(leapYear));
    format = format.replace(/{M}/g, monthNames[gm].short);
    format = format.replace(/{O}/g, gtz);
    format = format.replace(/{V}/g, Number.toEnglishWords(gy));
    format = format.replace(/{W}/g, String(this.getDay()));
    format = format.replace(/{Y}/g, String(gy));
    format = format.replace(/[{,}]/g, '');
    return format;
};
function jdEncodeVars(str) {
    var chars = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
        'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    for (var _i = 0, chars_1 = chars; _i < chars_1.length; _i++) {
        var ch = chars_1[_i];
        str = str.replace(new RegExp(ch, 'g'), "{".concat(ch, "}"));
    }
    return str;
}
Number.ziroPad = function (num) {
    var str = "";
    if (num < 10)
        str = '0' + num;
    else
        str = num.toString();
    return str;
};
Number.prototype.ziroPad = function () {
    return Number.ziroPad(this);
};
Number.toEnglishWords = function (number) {
    number = typeof number == "number" ? number : parseInt(number);
    var a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '], b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    if ((number = number.toString()).length <= 9) {
        var n = ('000000000' + number).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (n) {
            var str = '';
            str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore ' : '';
            str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh ' : '';
            str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'thousand ' : '';
            str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'hundred ' : '';
            str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
            return str.substring(0, 1).toUpperCase() + str.substring(1);
        }
        else {
            return String(number);
        }
    }
    else {
        return String(number);
    }
};
Number.toPersianWords = function (number, counter) {
    if (counter === void 0) { counter = false; }
    number = typeof number == "number" ? number : parseInt(number);
    var yekan = ["صفر", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"], dahgan = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"], dahyek = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"], sadgan = ["", "یکصد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"], basegan = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];
    if (number == 0)
        return "صفر";
    var stotal = "";
    if (number.toString().length <= 3) {
        var d12 = number % 100, d3 = Math.trunc(number / 100);
        if (d3 != 0) {
            stotal = sadgan[d3] + " و ";
        }
        if ((d12 >= 10) && (d12 <= 19)) {
            stotal = stotal + dahyek[d12 - 10];
        }
        else {
            var d2 = Math.trunc(d12 / 10);
            if (d2 != 0) {
                stotal = stotal + dahgan[d2] + " و ";
            }
            var d1 = Math.trunc(d12 % 10);
            if (d1 != 0) {
                stotal = stotal + yekan[d1] + " و ";
            }
            stotal = stotal.slice(0, stotal.length - 3);
        }
    }
    else {
        var padLen = Array.chunk(number.toString().split(""), 3);
        padLen = padLen[padLen.length - 1].length;
        switch (padLen) {
            case 1:
                padLen = 2;
                break;
            case 2:
                padLen = 1;
                break;
            default: padLen = 0;
        }
        number = number.toString().padStart(number.toString().length + padLen, '0');
        var L = Math.trunc(number.toString().length / 3 - 1), b = null;
        for (var i = 0; i <= L; i++) {
            b = parseInt(number.toString().substr(i * 3, 3));
            if (b != 0) {
                stotal = stotal + Number.toPersianWords(b) + " " + basegan[L - i] + " و ";
            }
        }
        stotal = stotal.slice(0, -4);
    }
    stotal = stotal.trim();
    if (!counter) {
        return stotal;
    }
    else {
        if (number == 1) {
            return "اول";
        }
        else if ("".concat(number).slice(-1) == "3" && number.toString().slice(-2) != 'ده') {
            return stotal.toString().slice(0, -1) + "وم";
        }
        else if ("".concat(number).slice(-2) == "30") {
            return stotal + " ام";
        }
        else {
            return stotal + "م";
        }
    }
};
/**
 * Returns an array with arrays of the given size.
 *
 * @param myArray {Array} array to split
 * @param chunk_size {Integer} Size of every group
 */
Array.chunk = function (myArray, chunk_size) {
    var index = 0;
    var arrayLength = myArray.length;
    var tempArray = [];
    for (index = 0; index < arrayLength; index += chunk_size) {
        tempArray.push(myArray.slice(index, index + chunk_size));
    }
    return tempArray;
};
