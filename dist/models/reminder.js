"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCandidateDaysInInterval = exports.getAverageMinutesBetweenNotifications = exports.getMinutesPerInterval = exports.ReminderTypeSchema = void 0;
const zod_1 = require("zod");
const svelte_i18n_1 = require("svelte-i18n");
const store_1 = require("svelte/store");
const colors_1 = require("../constants/colors");
const weekdays_1 = require("../constants/weekdays");
const intervals_1 = require("../constants/intervals");
const t = (0, store_1.get)(svelte_i18n_1._);
exports.ReminderTypeSchema = zod_1.z.object({
    id: zod_1.z.string().optional().nullable(),
    title: zod_1.z.string(),
    color: zod_1.z.enum(colors_1.REMINDER_COLORS),
    isListType: zod_1.z.boolean(),
    items: zod_1.z.array(zod_1.z.string()).optional(),
    interval: zod_1.z.enum(intervals_1.REMINDER_INTERVALS),
    timesPerInterval: zod_1.z.number().int(),
    weekdays: zod_1.z.array(zod_1.z.enum(weekdays_1.REMINDER_WEEKDAYS)),
    timeRange: zod_1.z.object({
        from: zod_1.z.string(),
        to: zod_1.z.string(),
    }),
    minTimeBetween: zod_1.z.number().int(),
    notes: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean(),
    notificationsScheduledAt: zod_1.z.array(zod_1.z.number().int()).optional().nullable().default([]),
    notificationScheduledAt: zod_1.z.union([zod_1.z.number().int(), zod_1.z.date()]).optional().nullable(),
    addedToScheduleAt: zod_1.z.union([zod_1.z.number().int(), zod_1.z.date()]).optional().nullable(),
    scheduleIndex: zod_1.z.number().int().optional(),
    scheduleNextReminders: zod_1.z.boolean().optional(),
    errors: zod_1.z.array(zod_1.z.string()).optional(),
    userId: zod_1.z.string().optional(),
}).extend({
    title: zod_1.z
        .string()
        .min(3, { message: t('errors.min_length', { values: { n: 3 } }) }),
    items: zod_1.z.array(zod_1.z.string().min(3, { message: t('errors.min_length', { values: { n: 3 } }) })).optional(),
    weekdays: zod_1.z
        .array(zod_1.z.enum(weekdays_1.REMINDER_WEEKDAYS))
        .min(1, { message: t('errors.weekday.required') }),
    timeRange: zod_1.z.object({
        from: zod_1.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.invalidTime'),
        }),
        to: zod_1.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, {
            message: t('errors.invalidTime'),
        }),
    }),
}).refine((data) => {
    if (data.isListType) {
        return Array.isArray(data.items) && data.items.length > 0;
    }
    return true;
}, {
    message: t('errors.items.required'),
    path: ['items'],
});
const getMinutesPerInterval = (interval) => {
    switch (interval) {
        case intervals_1.REMINDER_INTERVALS.daily:
            return 24 * 60;
        case intervals_1.REMINDER_INTERVALS.weekly:
            return 7 * 24 * 60;
        case intervals_1.REMINDER_INTERVALS.monthly:
            return 30 * 24 * 60;
        case intervals_1.REMINDER_INTERVALS.yearly:
            return 365 * 24 * 60;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
};
exports.getMinutesPerInterval = getMinutesPerInterval;
const getAverageMinutesBetweenNotifications = (reminder, user, skipToday) => {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + user.utcOffset * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const candidateDaysInInterval = (0, exports.getCandidateDaysInInterval)(reminder, user, skipToday);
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
};
exports.getAverageMinutesBetweenNotifications = getAverageMinutesBetweenNotifications;
const getCandidateDaysInInterval = (reminder, user, skipToday = false) => {
    // for daily interval, we also need to loop over next 8 days to find next allowed weekday as today might not be allowed or already over
    const daysPerInterval = reminder.interval == 'daily' ? 7 : getNumDaysPerInterval(reminder.interval);
    const candidateDays = [];
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const userLocalTimestamp = currentTimestamp + user.utcOffset * 60; // Adjust current timestamp to user's local time
    const userLocalDate = new Date(userLocalTimestamp * 1000);
    const toMinutes = reminder.timeRange.to.split(':').map(Number)[0] * 60 + reminder.timeRange.to.split(':').map(Number)[1];
    const nowMinutes = userLocalDate.getHours() * 60 + userLocalDate.getMinutes();
    let todayIsAllowed = false;
    for (let i = 0; i < daysPerInterval + 1; i++) {
        const candidateDay = new Date(userLocalDate);
        candidateDay.setDate(userLocalDate.getDate() + i);
        const candidateWeekday = candidateDay.toLocaleString('en-US', { weekday: 'short' }).toLowerCase();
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
};
exports.getCandidateDaysInInterval = getCandidateDaysInInterval;
function getNumDaysPerInterval(interval) {
    switch (interval) {
        case intervals_1.REMINDER_INTERVALS.daily:
            return 1;
        case intervals_1.REMINDER_INTERVALS.weekly:
            return 7;
        case intervals_1.REMINDER_INTERVALS.monthly:
            return 30;
        case intervals_1.REMINDER_INTERVALS.yearly:
            return 365;
        default:
            throw new Error(`Unknown interval: ${interval}`);
    }
}
