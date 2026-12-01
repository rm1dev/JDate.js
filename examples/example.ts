import { isJalaliLeapYear, parseDate, toGregorian, toJalali, type CivilDate } from '../core.js';
import '../date.extensions';

const dates = [
    { name: 'First supported day', date: { year: 1300, month: 1, day: 1 } },
    { name: 'Nowruz', date: { year: 1403, month: 1, day: 1 } },
    { name: 'Leap Esfand', date: { year: 1403, month: 12, day: 30 } },
    { name: 'Last supported day', date: { year: 1478, month: 12, day: 30 } },
];

const format = ({ year, month, day }: CivilDate) =>
    [year, month, day].map(part => String(part).padStart(2, '0')).join('-');

console.table(dates.map(({ name, date }) => {
    const gregorian = toGregorian(date);
    return {
        Example: name,
        Jalali: format(date),
        Gregorian: format(gregorian),
        Leap: isJalaliLeapYear(date.year),
        'Round trip': format(toJalali(gregorian)),
    };
}));

const timestamp = parseDate('۱۴۰۳-۰۱-۰۱T03:30+03:30', 'jalali');
console.log('UTC timestamp', new Date(timestamp).toISOString());
console.log('Non-leap Esfand', parseDate('1404-12-30', 'jalali')); // NaN

const local = new Date(2024, 2, 20, 13, 30);
console.log('Legacy local formats', local.echoFa('Y/m/d H:i:s'), local.echo('Y/m/d H:i:s'));
