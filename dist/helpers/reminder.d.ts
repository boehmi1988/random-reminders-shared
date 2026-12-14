import { Reminder } from '../models/reminder';
export declare const getMinutesPerInterval: (interval: string) => number;
export declare const getReminderMinutesPerDay: (reminder: Partial<Reminder>) => number;
export declare const shouldShowReminderMinTimeBetween: (reminder: Partial<Reminder>) => boolean;
export declare const normalizeReminderMinTimeBetween: <T extends Partial<Reminder>>(reminder: T) => T;
declare const UTC_WEEKDAY_KEYS: readonly ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Calendar day (YYYY-MM-DD) of a user-local date. */
export declare const getUtcDayKey: (date: Date) => string;
/** Weekday key ('mon', 'tue', ...) of a user-local date. */
export declare const getUtcWeekdayKey: (date: Date) => (typeof UTC_WEEKDAY_KEYS)[number];
export declare const getAverageMinutesBetweenNotifications: (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday: boolean) => number;
export declare const getCandidateDaysInInterval: (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday?: boolean) => Date[];
export declare const remindersHaveDifferentTimings: (reminder1: Reminder, reminder2: Reminder) => boolean;
export {};
