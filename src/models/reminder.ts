import { z } from 'zod';
import { _ } from 'svelte-i18n';
import { get } from 'svelte/store';
import { REMINDER_COLORS } from '../constants/colors';
import { REMINDER_WEEKDAYS } from '../constants/weekdays';
import { REMINDER_INTERVALS } from '../constants/intervals';
import { User } from './user';

const t = get(_);

export const ReminderTypeSchema = z.object({
    id: z.string().optional().nullable(),
    title: z.string(),
    color: z.enum(REMINDER_COLORS),
    isListType: z.boolean(),
    items: z.array(z.string()).optional(),
    interval: z.enum(REMINDER_INTERVALS),
    timesPerInterval: z.number().int(),
    weekdays: z.array(z.enum(REMINDER_WEEKDAYS)),
    timeRange: z.object({
        from: z.string(),
        to: z.string(),
    }),
    minTimeBetween: z.number().int(),
    notes: z.string().optional(),
    isActive: z.boolean(),
    notificationsScheduledAt: z.array(z.number().int()).optional().nullable().default([]),
    notificationScheduledAt: z.union([z.number().int(), z.date()]).optional().nullable(),
    addedToScheduleAt: z.union([z.number().int(), z.date()]).optional().nullable(),
    scheduleIndex: z.number().int().optional(),
    scheduleNextReminders: z.boolean().optional(),
    errors: z.array(z.string()).optional(),
    userId: z.string().optional(),
}).extend({
    title: z
        .string()
        .min(3, {message: t('errors.min_length', {values: {n: 3}})}),
    items: z.array(z.string().min(3, {message: t('errors.min_length', {values: {n: 3}})})).optional(),
    weekdays: z
        .array(z.enum(REMINDER_WEEKDAYS))
        .min(1, {message: t('errors.weekday.required')}),
    timeRange: z.object({
        from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.invalidTime'),
        }),
        to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.invalidTime'),
        }),
    }),
}).refine(
    (data) => {
        if (data.isListType) {
            return Array.isArray(data.items) && data.items.length > 0;
        }
        return true;
    },
    {
        message: t('errors.items.required'),
        path: ['items'],
    }
);

export type Reminder = z.infer<typeof ReminderTypeSchema>;

export const getMinutesPerInterval = (interval: string) => {
    switch (interval) {
        case REMINDER_INTERVALS.daily:
            return 24 * 60;
        case REMINDER_INTERVALS.weekly:
            return 7 * 24 * 60;
        case REMINDER_INTERVALS.monthly:
            return 30 * 24 * 60;
        case REMINDER_INTERVALS.yearly:
            return 365 * 24 * 60;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}

export const getAverageMinutesBetweenNotifications = (reminder: Partial<Reminder>, user: Partial<User>, skipToday: boolean) => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + user.utcOffset * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);

    const candidateDaysInInterval = getCandidateDaysInInterval(reminder, user, skipToday);

    if (candidateDaysInInterval.length === 0) {
        throw new Error('No candidate days in interval for reminder, cannot calculate average minutes between notifications.');
    }

    const [fromH, fromM] = reminder.timeRange.from.split(':').map(Number);
    const [toH, toM] = reminder.timeRange.to.split(':').map(Number);
    const toMinutes = toH * 60 + toM;
    const fromMinutes = fromH * 60 + fromM;
    const availableMinutesPerDay = toMinutes - fromMinutes;
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    const minimumMinutesLeftToday = 5;
    const nextCandidateDay = candidateDaysInInterval[0];
    const nextCandidateDayIsToday = nextCandidateDay.toDateString() === userLocalDate.toDateString();
    let canBeScheduledToday = false;

    if (nextCandidateDayIsToday) {
        if (nowMinutes < fromMinutes || (fromMinutes <= nowMinutes && nowMinutes <= toMinutes - minimumMinutesLeftToday)) {
            console.log('Scheduling can happen today', nowMinutes, fromMinutes, toMinutes, user.utcOffset);
            canBeScheduledToday = true;
        }
    }

    let numberOfCandidateDaysInInterval = candidateDaysInInterval.length;

    // for daily interval, if we can schedule today, we want to schedule for today and the next allowed day
    // but need to guarantee the exact number of reminders per day - not total number spread over 2 days
    if (canBeScheduledToday && reminder.interval == 'daily') {
        numberOfCandidateDaysInInterval = 1;
    }

    const availableMinutesInInterval = numberOfCandidateDaysInInterval * availableMinutesPerDay;
    return Math.floor(availableMinutesInInterval / (reminder.timesPerInterval));
}

export const getCandidateDaysInInterval = (reminder: Partial<Reminder>, user: Partial<User>, skipToday: boolean): Date[] => {
    // for daily interval, we also need to loop over next 8 days to find next allowed weekday as today might not be allowed or already over
    const daysPerInterval = reminder.interval == 'daily' ? 7 : getNumDaysPerInterval(reminder.interval);
    const candidateDays: Date[] = [];
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + user.utcOffset * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const toMinutes = reminder.timeRange.to.split(':').map(Number)[0] * 60 + reminder.timeRange.to.split(':').map(Number)[1];
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    let todayIsAllowed = false;

    for (let i = 0; i < daysPerInterval + 1; i++) {
        const candidateDay = new Date(userLocalDate);
        candidateDay.setDate(userLocalDate.getDate() + i);
        const candidateWeekday = candidateDay.toLocaleString('en-US', {weekday: 'short'}).toLowerCase();
        // @ts-ignore
        if (reminder.weekdays.includes(candidateWeekday)) {

            const dayIsToday = candidateDay.toDateString() === userLocalDate.toDateString();

            if (dayIsToday && skipToday)
                continue;

            if (!dayIsToday || (dayIsToday && nowMinutes < toMinutes)) {

                if (dayIsToday)
                    todayIsAllowed = true;

                candidateDays.push(candidateDay);
            }

            if (reminder.interval == 'daily') {
                // for daily interval, we only need the next allowed weekday
                // if today is allowed we take 2 days, otherwise just 1
                if ((todayIsAllowed && candidateDays.length == 2) || (!todayIsAllowed && candidateDays.length == 1)) {
                    console.log('Found enough candidate days for daily interval, stopping search.', candidateDays.length);
                    break;
                }
            }
        }
    }

    console.log("candidateDays", candidateDays);

    return candidateDays;
}

function getNumDaysPerInterval(interval: string): number {
    switch (interval) {
        case REMINDER_INTERVALS.daily:
            return 1;
        case REMINDER_INTERVALS.weekly:
            return 7;
        case REMINDER_INTERVALS.monthly:
            return 30;
        case REMINDER_INTERVALS.yearly:
            return 365;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}
