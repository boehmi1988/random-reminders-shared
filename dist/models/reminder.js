"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReminderTypeSchema = exports.buildReminderSchema = exports.getMinutesPerInterval = void 0;
const zod_1 = require("zod");
const svelte_i18n_1 = require("svelte-i18n");
const store_1 = require("svelte/store");
const colors_1 = require("../constants/colors");
const weekdays_1 = require("../constants/weekdays");
const intervals_1 = require("../constants/intervals");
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
const averageMinutesBetweenNotificationsFunctionSchema = zod_1.z.function().output(zod_1.z.number().int());
const buildReminderSchema = () => {
    const t = (0, store_1.get)(svelte_i18n_1._);
    const Base = zod_1.z.object({
        id: zod_1.z.string().optional().nullable(),
        title: zod_1.z.string(),
        color: zod_1.z.enum(colors_1.REMINDER_COLORS),
        isListType: zod_1.z.boolean(),
        items: zod_1.z.array(zod_1.z.string()).optional(),
        interval: zod_1.z.enum(intervals_1.REMINDER_INTERVALS),
        timesPerInterval: zod_1.z.number().int(),
        weekdays: zod_1.z.array(zod_1.z.enum(weekdays_1.REMINDER_WEEKDAYS)),
        timeRange: zod_1.z.object({ from: zod_1.z.string(), to: zod_1.z.string() }),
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
    })
        .extend({
        title: zod_1.z.string().min(3, { message: t('errors.min_length', { values: { n: 3 } }) }),
        items: zod_1.z.array(zod_1.z.string().min(3, { message: t('errors.min_length', { values: { n: 3 } }) })).optional(),
        weekdays: zod_1.z.array(zod_1.z.enum(weekdays_1.REMINDER_WEEKDAYS)).min(1, { message: t('errors.weekday.required') }),
        timeRange: zod_1.z.object({
            from: zod_1.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { message: t('errors.invalidTime') }),
            to: zod_1.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { message: t('errors.invalidTime') }),
        }),
    })
        .refine((data) => (data.isListType ? Array.isArray(data.items) && data.items.length > 0 : true), { message: t('errors.items.required'), path: ['items'] });
    return Base.transform((data) => {
        const getAverageMinutesBetweenNotifications = averageMinutesBetweenNotificationsFunctionSchema.implement(() => {
            const intervalMinutes = (0, exports.getMinutesPerInterval)(data.interval);
            const times = Math.max(1, data.timesPerInterval ?? 1);
            return Math.floor(intervalMinutes / times);
        });
        return {
            ...data,
            getAverageMinutesBetweenNotifications,
        };
    });
};
exports.buildReminderSchema = buildReminderSchema;
exports.ReminderTypeSchema = (0, exports.buildReminderSchema)();
