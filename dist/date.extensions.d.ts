/**
 * Jalali date for typescript | javascript
 *
 * @author Reza Moghaddam [rm1.ir] @rm1dev
 * @version 3.1.0
 */
interface Date {
    echo(format?: string): string;
    echoFa(format?: string): string;
    /** Populated when the date is set or its Jalali fields are synchronized. */
    jalali: {
        year: number;
        month: number;
        date: number;
    };
    /** Uses the receiver's Gregorian year. */
    isLeapYear(year?: number): number;
    isJalaliLeapYear(): number;
    realWeekNumber(): number;
    getTimezone(): string;
    getJalaliShortYear(): number;
    getJalaliDay(): number;
    getJalaliDate(): number;
    getJalaliMonth(): number;
    getJalaliFullYear(): number;
    jalaliSync(): void;
    setJalali(year?: number, month?: number, date?: number, hours?: number, minutes?: number, seconds?: number): Date | number;
}
interface DateConstructor {
    isLeapYear(year: number): number;
    isJalaliLeapYear(year: number | string): number;
    realWeekNumber(string: string | number): number;
    /** Uses zero-based months in the input and result. */
    gregorianToJalali(gy: number | string, gm: number | string, gd: number | string): {
        year: number;
        month: number;
        date: number;
    };
    /** Uses zero-based months in the input and result. */
    jalaliToGregorian(jy: number | string, jm: number | string, jd: number | string): {
        year: number;
        month: number;
        date: number;
    };
    parseJalali(string: string): number;
}
interface NumberConstructor {
    ziroPad(number: number): string;
    toEnglishWords(number: number | string): string;
    toPersianWords(number: number | string, counter?: boolean): string;
}
interface Number {
    ziroPad(): string;
}
interface String {
    cut(left: string, right: string, withBoth?: boolean): string;
    trnumToFa(): string;
    trnumToEn(): string;
}
interface ArrayConstructor {
    chunk(myArray: any, chunk_size: any): any;
}
interface StringConstructor {
    trnumToFa(str: string | number): string;
    trnumToEn(str: string | number): string;
}
declare const jalaliMonths: {
    long: string;
    short: string;
}[], jalaliSeasons: {
    long: string;
    short: string;
}[], jalaliWeeks: {
    long: string;
    short: string;
}[], monthNames: {
    long: string;
    short: string;
}[], seasonNames: {
    long: string;
    short: string;
}[], weekNames: {
    long: string;
    short: string;
}[];
declare function jdEncodeVars(str: string): string;
