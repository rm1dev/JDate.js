/** Pure calendar operations through the optional jdate.js/core.js entry. */
interface CivilDate {
    year: number;
    month: number;
    day: number;
}
type Calendar = 'jalali' | 'gregorian';
declare function isGregorianLeapYear(year: number): boolean;
declare function isJalaliLeapYear(year: number): boolean;
/** Convert a one-based Jalali date in 1300..1478 to a Gregorian civil date. */
declare function toGregorian(date: CivilDate): CivilDate;
/** Convert a one-based Gregorian date in 1921-03-21..2100-03-20 to Jalali. */
declare function toJalali(date: CivilDate): CivilDate;
/** Parse a complete date or explicitly zoned date-time to epoch milliseconds. */
declare function parseDate(input: string, calendar: Calendar): number;
export type { CivilDate, Calendar };
export { toGregorian, toJalali, isJalaliLeapYear, isGregorianLeapYear, parseDate };
