import { Reminder } from '../models/reminder';
export declare const getMinutesPerInterval: (interval: string) => number;
export declare const getReminderMinutesPerDay: (reminder: Partial<Reminder>) => number;
export declare const shouldShowReminderMinTimeBetween: (reminder: Partial<Reminder>) => boolean;
export declare const normalizeReminderMinTimeBetween: <T extends Partial<Reminder>>(reminder: T) => T;
export declare const getAverageMinutesBetweenNotifications: (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday: boolean) => number;
export declare const getCandidateDaysInInterval: (reminder: Partial<Reminder>, utcOffsetMinutes: number, skipToday?: boolean) => Date[];
export declare const remindersHaveDifferentTimings: (reminder1: Reminder, reminder2: Reminder) => boolean;
