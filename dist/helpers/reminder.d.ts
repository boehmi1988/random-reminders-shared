import { Reminder } from '../models/reminder';
import { User } from '../models/user';
export declare const getMinutesPerInterval: (interval: string) => number;
export declare const getMinTimeBetweenNotificationsLimit: (reminder: Partial<Reminder>, user: Partial<User>) => number;
export declare const getAverageMinutesBetweenNotifications: (reminder: Partial<Reminder>, user: Partial<User>, skipToday: boolean) => number;
export declare const getCandidateDaysInInterval: (reminder: Partial<Reminder>, user: Partial<User>, skipToday?: boolean) => Date[];
export declare const remindersHaveDifferentTimings: (reminder1: Reminder, reminder2: Reminder) => boolean;
